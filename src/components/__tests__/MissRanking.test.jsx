import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import MissRanking from '../MissRanking'

const STORAGE_KEY = 'miss-records'

beforeEach(() => {
  localStorage.clear()
})

/**
 * テスト用レコードを localStorage に直接セットするヘルパー
 */
function seedRecords(entries) {
  const data = {}
  for (const [municipalityCode, frequency, physical, career, count] of entries) {
    const key = `miss:${municipalityCode}:${frequency}:${physical}:${career}`
    data[key] = { count, last: '2026-08-22T00:00:00.000Z' }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

describe('MissRanking', () => {
  it('TC-MR-01: データがないとき「まだ記録がありません」が表示される', () => {
    // localStorage は空（beforeEach で clear 済み）
    render(<MissRanking municipalityCode="13105" />)
    expect(screen.getByText('まだ記録がありません')).toBeInTheDocument()
  })

  it('TC-MR-02: 件数の多い順に最大10件表示される（12件あっても10件まで）', () => {
    // 13105 に 12 件セット（count は 1〜12）
    const entries = Array.from({ length: 12 }, (_, i) => [
      '13105', `freq${i}`, '平気', '事務', i + 1
    ])
    seedRecords(entries)

    render(<MissRanking municipalityCode="13105" />)

    // 表示されるリストアイテムが 10 件以内であることを確認
    const items = screen.getAllByRole('listitem')
    expect(items.length).toBeLessThanOrEqual(10)
    // count が最大のものが先頭に来ていること（12件目 count=12 が先頭）
    expect(items[0].textContent).toMatch(/12/)
  })

  it('TC-MR-03: municipalityCode を変更すると表示が切り替わる', () => {
    seedRecords([
      ['13105', '週1回', '平気', '事務', 5],
      ['13105', '週2〜3回', '軽作業', 'その他', 3],
      ['13105', '月に数回', '座り仕事', '専門・技術', 1],
      ['13107', '週1回', '軽作業', '製造・技能', 8],
      ['13107', '不定期', '平気', '販売・接客', 2],
    ])

    const { rerender } = render(<MissRanking municipalityCode="13105" />)
    // 13105 は 3 件
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    // municipalityCode を 13107 に変更
    rerender(<MissRanking municipalityCode="13107" />)
    // 13107 は 2 件
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    // 13107 のデータ（count=8 が先頭）が表示される
    expect(screen.getAllByRole('listitem')[0].textContent).toMatch(/8/)
  })
})
