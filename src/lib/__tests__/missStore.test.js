import { describe, it, expect, beforeEach } from 'vitest'
import { initMissStore, incrementMiss, getMissesByMunicipality } from '../missStore.js'

describe('missStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  // TC-S-01: initMissStore — 初回でデモデータが投入される
  it('TC-S-01: initMissStore — localStorage が空なら miss-records キーが作成される', () => {
    expect(localStorage.getItem('miss-records')).toBeNull()
    initMissStore()
    const raw = localStorage.getItem('miss-records')
    expect(raw).not.toBeNull()
    const records = JSON.parse(raw)
    // デモデータが1件以上ある
    expect(Object.keys(records).length).toBeGreaterThan(0)
    // キーが miss: で始まっている
    expect(Object.keys(records).every(k => k.startsWith('miss:'))).toBe(true)
  })

  // TC-S-02: initMissStore — 既存データがある場合は上書きしない
  it('TC-S-02: initMissStore — 既存データがある場合は上書きしない', () => {
    const existing = { 'miss:13105:週1回:平気:事務': { count: 99, last: '2026-01-01T00:00:00.000Z' } }
    localStorage.setItem('miss-records', JSON.stringify(existing))
    initMissStore()
    const records = JSON.parse(localStorage.getItem('miss-records'))
    expect(records['miss:13105:週1回:平気:事務'].count).toBe(99)
  })

  // TC-S-03: incrementMiss — 新規キーのカウントが 1 になる
  it('TC-S-03: incrementMiss — 新規キーのカウントが 1 になる', () => {
    const result = incrementMiss({ municipalityCode: '13105', frequency: '週1回', physical: '平気', career: '事務' })
    expect(result).toBe(1)
  })

  // TC-S-04: incrementMiss — 既存キーのカウントが 1 増える
  it('TC-S-04: incrementMiss — 既存キーのカウントが 1 増える', () => {
    const conditions = { municipalityCode: '13105', frequency: '週1回', physical: '平気', career: '事務' }
    const key = 'miss:13105:週1回:平気:事務'
    localStorage.setItem('miss-records', JSON.stringify({ [key]: { count: 5, last: '2026-01-01T00:00:00.000Z' } }))
    const result = incrementMiss(conditions)
    expect(result).toBe(6)
  })

  // TC-S-05: incrementMiss — last フィールドが ISO 8601 形式
  it('TC-S-05: incrementMiss — last フィールドが有効な ISO 8601 文字列', () => {
    incrementMiss({ municipalityCode: '13105', frequency: '週1回', physical: '平気', career: '事務' })
    const records = JSON.parse(localStorage.getItem('miss-records'))
    const last = records['miss:13105:週1回:平気:事務'].last
    expect(typeof last).toBe('string')
    expect(isNaN(new Date(last).getTime())).toBe(false)
  })

  // TC-S-06: getMissesByMunicipality — 指定した区コードのレコードのみ返す
  it('TC-S-06: getMissesByMunicipality — 指定区コードのレコードのみ返す', () => {
    localStorage.setItem('miss-records', JSON.stringify({
      'miss:13105:週1回:平気:事務':         { count: 3, last: '2026-08-01T00:00:00.000Z' },
      'miss:13105:週2〜3回:軽作業:その他':  { count: 7, last: '2026-08-02T00:00:00.000Z' },
      'miss:13107:週1回:平気:専門・技術':   { count: 2, last: '2026-08-03T00:00:00.000Z' },
    }))
    const result = getMissesByMunicipality('13105')
    expect(result).toHaveLength(2)
    // 13107 のレコードが含まれていない
    const allKeys = Object.keys(JSON.parse(localStorage.getItem('miss-records')))
    const filteredKeys = allKeys.filter(k => k.startsWith('miss:13105:'))
    expect(result).toHaveLength(filteredKeys.length)
  })

  // TC-S-07: getMissesByMunicipality — count の降順で返る
  it('TC-S-07: getMissesByMunicipality — count 降順で返る', () => {
    localStorage.setItem('miss-records', JSON.stringify({
      'miss:13105:週1回:平気:事務':              { count:  3, last: '2026-08-01T00:00:00.000Z' },
      'miss:13105:週2〜3回:軽作業:その他':       { count: 10, last: '2026-08-02T00:00:00.000Z' },
      'miss:13105:月に数回:座り仕事:専門・技術': { count:  7, last: '2026-08-03T00:00:00.000Z' },
    }))
    const result = getMissesByMunicipality('13105')
    expect(result[0].count).toBe(10)
    expect(result[1].count).toBe(7)
    expect(result[2].count).toBe(3)
  })

  // TC-S-08: getMissesByMunicipality — データがないときは空配列を返す
  it('TC-S-08: getMissesByMunicipality — データがないときは空配列を返す', () => {
    const result = getMissesByMunicipality('13105')
    expect(result).toEqual([])
  })

  // TC-S-09: MissRecord の各フィールドが正しく分解される
  it('TC-S-09: キーから frequency/physical/career が正しく分解される', () => {
    localStorage.setItem('miss-records', JSON.stringify({
      'miss:13105:週2〜3回:座り仕事:事務': { count: 5, last: '2026-08-22T10:00:00.000Z' },
    }))
    const result = getMissesByMunicipality('13105')
    expect(result).toHaveLength(1)
    expect(result[0].frequency).toBe('週2〜3回')
    expect(result[0].physical).toBe('座り仕事')
    expect(result[0].career).toBe('事務')
    expect(result[0].count).toBe(5)
  })
})
