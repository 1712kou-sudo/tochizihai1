import { describe, it, expect } from 'vitest'
import { matchReceptacles } from '../lib/match.js'

const makeReceptacle = (overrides) => ({
  id: 'r0001',
  name: 'テスト施設',
  municipality_code: '13105',
  category: '地域包括支援センター',
  field: '見守り',
  role: '訪問の同行',
  address: '東京都文京区本郷1-1-1',
  lat: 35.708,
  lng: 139.757,
  source: 'D-4',
  source_name: 'テスト',
  frequency_tags: ['週1回'],
  physical_tags: ['軽作業'],
  career_tags: ['事務'],
  paid: true,
  estimated: true,
  ...overrides,
})

const BASE_CONDITIONS = {
  municipalityCode: '13105',
  frequency: '週1回',
  physical: '軽作業',
  career: '事務',
}

describe('matchReceptacles', () => {
  // TC-M-01
  it('3条件すべて一致するレコードのみ返す', () => {
    const receptacles = [
      makeReceptacle({ id: 'rA' }), // 一致
      makeReceptacle({ id: 'rB', frequency_tags: ['週2〜3回'] }), // frequency不一致
      makeReceptacle({ id: 'rC', physical_tags: ['座り仕事'] }), // physical不一致
    ]
    const result = matchReceptacles(receptacles, BASE_CONDITIONS)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('rA')
  })

  // TC-M-02
  it('区コードが異なるレコードは除外される', () => {
    const receptacles = [
      makeReceptacle({ id: 'r1', municipality_code: '13105' }),
      makeReceptacle({ id: 'r2', municipality_code: '13107' }),
    ]
    const result = matchReceptacles(receptacles, BASE_CONDITIONS)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('r1')
  })

  // TC-M-03
  it('タグが複数ある受け皿は、含まれていれば一致とみなす', () => {
    const receptacles = [
      makeReceptacle({ frequency_tags: ['週1回', '週2〜3回'] }),
    ]
    const result = matchReceptacles(receptacles, {
      ...BASE_CONDITIONS,
      frequency: '週2〜3回',
    })
    expect(result).toHaveLength(1)
  })

  // TC-M-04
  it('条件に合う受け皿がゼロ件のとき空配列を返す', () => {
    const receptacles = [
      makeReceptacle({ career_tags: ['事務'] }),
      makeReceptacle({ career_tags: ['専門・技術'] }),
    ]
    const result = matchReceptacles(receptacles, {
      ...BASE_CONDITIONS,
      career: '製造・技能',
    })
    expect(result).toEqual([])
  })

  // TC-M-05
  it('受け皿データが空のとき空配列を返す', () => {
    const result = matchReceptacles([], BASE_CONDITIONS)
    expect(result).toEqual([])
  })

  // TC-M-06
  it('career_tags に "その他" を含む受け皿は career: "その他" でマッチする', () => {
    const receptacles = [makeReceptacle({ career_tags: ['その他'] })]
    const result = matchReceptacles(receptacles, {
      ...BASE_CONDITIONS,
      career: 'その他',
    })
    expect(result).toHaveLength(1)
  })
})
