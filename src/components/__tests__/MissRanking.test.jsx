import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import MissRanking from '../MissRanking'

const STORAGE_KEY = 'miss-records'

beforeEach(() => {
  localStorage.clear()
})

function seedRecords(entries) {
  const data = {}
  for (const [code, freq, phys, career, count] of entries) {
    data[`miss:${code}:${freq}:${phys}:${career}`] = {
      count,
      last: '2026-08-22T00:00:00.000Z',
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

describe('MissRanking', () => {
  it('TC-MR-01: データがないとき「まだ記録がありません」が表示される', () => {
    render(<MissRanking municipalityCode="13105" />)
    expect(screen.getByText('まだ記録がありません')).toBeInTheDocument()
  })

  it('TC-MR-02: 12件あっても最大10件だけ表示され、最多 count が先頭', () => {
    const entries = Array.from({ length: 12 }, (_, i) => [
      '13105', `週${i + 1}回`, '平気', '事務', 100 - i,
    ])
    seedRecords(entries)

    render(<MissRanking municipalityCode="13105" />)

    const items = screen.getAllByRole('listitem')
    expect(items.length).toBeLessThanOrEqual(10)
    // 先頭が最大 count（100）を含む
    expect(items[0].textContent).toMatch(/100/)
  })

  it('TC-MR-03: municipalityCode を変更すると対応する区のデータが表示される', () => {
    seedRecords([
      ['13105', '週1回', '平気', '事務', 5],
      ['13105', '週2〜3回', '軽作業', 'その他', 3],
      ['13105', '月に数回', '座り仕事', '専門・技術', 1],
      ['13107', '週1回', '軽作業', '製造・技能', 8],
      ['13107', '不定期', '平気', '販売・接客', 2],
    ])

    const { rerender } = render(<MissRanking municipalityCode="13105" />)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    rerender(<MissRanking municipalityCode="13107" />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    // 13107 の最多（count=8）が先頭
    expect(items[0].textContent).toMatch(/8/)
  })
})
