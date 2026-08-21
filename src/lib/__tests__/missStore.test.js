import { describe, it, expect, beforeEach } from 'vitest'
import { initMissStore, incrementMiss, getMissesByMunicipality } from '../missStore.js'

describe('missStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('initMissStore', () => {
    it('TC-S-01: localStorage が空なら miss-records キーにデモデータが投入される', () => {
      // miss-records キーが存在しないことを確認
      expect(localStorage.getItem('miss-records')).toBeNull()

      initMissStore()

      // miss-records キーが作成されたことを確認
      const raw = localStorage.getItem('miss-records')
      expect(raw).not.toBeNull()

      const records = JSON.parse(raw)

      // デモデータが1件以上ある
      expect(Object.keys(records).length).toBeGreaterThanOrEqual(1)

      // 全キーが miss: で始まっている
      for (const key of Object.keys(records)) {
        expect(key).toMatch(/^miss:/)
      }
    })

    it('TC-S-02: miss-records が既存の場合は上書きしない', () => {
      // 既存データを仕込む
      const existing = {
        'miss:13105:週1回:平気:事務': { count: 99, last: '2026-01-01T00:00:00.000Z' },
      }
      localStorage.setItem('miss-records', JSON.stringify(existing))

      initMissStore()

      // 上書きされていないことを確認
      const records = JSON.parse(localStorage.getItem('miss-records'))
      expect(records['miss:13105:週1回:平気:事務'].count).toBe(99)
    })
  })

  describe('incrementMiss', () => {
    it('TC-S-03: 存在しないキーへの初回 incrementMiss はカウント 1 を返す', () => {
      const count = incrementMiss({
        municipalityCode: '13105',
        frequency: '週1回',
        physical: '平気',
        career: '事務',
      })
      expect(count).toBe(1)
    })

    it('TC-S-04: 既存キー（count=5）への incrementMiss はカウント 6 を返す', () => {
      // count=5 のデータを事前セット
      localStorage.setItem('miss-records', JSON.stringify({
        'miss:13105:週1回:平気:事務': { count: 5, last: '2026-01-01T00:00:00.000Z' },
      }))

      const count = incrementMiss({
        municipalityCode: '13105',
        frequency: '週1回',
        physical: '平気',
        career: '事務',
      })
      expect(count).toBe(6)
    })

    it('TC-S-05: incrementMiss 後の last フィールドが有効な ISO 8601 文字列である', () => {
      incrementMiss({
        municipalityCode: '13105',
        frequency: '週1回',
        physical: '平気',
        career: '事務',
      })

      const records = JSON.parse(localStorage.getItem('miss-records'))
      const last = records['miss:13105:週1回:平気:事務'].last

      expect(typeof last).toBe('string')
      expect(last.length).toBeGreaterThan(0)

      const date = new Date(last)
      expect(isNaN(date.getTime())).toBe(false)
    })
  })

  describe('getMissesByMunicipality', () => {
    it('TC-S-06: 指定した区コード（13105）のレコードのみ返す（13107 は含まない）', () => {
      localStorage.setItem('miss-records', JSON.stringify({
        'miss:13105:週1回:平気:事務':        { count: 3, last: '2026-08-01T00:00:00.000Z' },
        'miss:13105:週2〜3回:軽作業:その他': { count: 7, last: '2026-08-02T00:00:00.000Z' },
        'miss:13107:週1回:平気:専門・技術':  { count: 2, last: '2026-08-03T00:00:00.000Z' },
      }))

      const result = getMissesByMunicipality('13105')

      // 13105 のレコードは2件、13107 は含まれない
      expect(result).toHaveLength(2)

      // 返却された全レコードが13105に属する（count合計で検証）
      const totalCount = result.reduce((sum, r) => sum + r.count, 0)
      expect(totalCount).toBe(3 + 7) // 13105 の count 合計
    })

    it('TC-S-07: getMissesByMunicipality は count 降順で返る', () => {
      localStorage.setItem('miss-records', JSON.stringify({
        'miss:13105:週1回:平気:事務':              { count:  3, last: '2026-08-01T00:00:00.000Z' },
        'miss:13105:週2〜3回:軽作業:その他':       { count: 10, last: '2026-08-02T00:00:00.000Z' },
        'miss:13105:月に数回:座り仕事:専門・技術': { count:  7, last: '2026-08-03T00:00:00.000Z' },
      }))

      const result = getMissesByMunicipality('13105')

      expect(result).toHaveLength(3)
      expect(result[0].count).toBe(10)
      expect(result[1].count).toBe(7)
      expect(result[2].count).toBe(3)
    })

    it('TC-S-08: localStorage が空のとき空配列を返す', () => {
      const result = getMissesByMunicipality('13105')
      expect(result).toEqual([])
    })

    it('TC-S-09: キーから frequency / physical / career が正しく分解される', () => {
      localStorage.setItem('miss-records', JSON.stringify({
        'miss:13105:週2〜3回:座り仕事:事務': { count: 5, last: '2026-08-22T10:00:00.000Z' },
      }))

      const result = getMissesByMunicipality('13105')

      expect(result).toHaveLength(1)

      const record = result[0]
      expect(record.frequency).toBe('週2〜3回')
      expect(record.physical).toBe('座り仕事')
      expect(record.career).toBe('事務')
      expect(record.count).toBe(5)
      expect(record.last).toBe('2026-08-22T10:00:00.000Z')
    })
  })
})
