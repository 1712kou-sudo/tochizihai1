/**
 * 空振り記録ストア
 *
 * localStorage キー: "miss-records"
 * 値: JSON.stringify({ "miss:{code}:{frequency}:{physical}:{career}": { count, last }, ... })
 */

const STORAGE_KEY = 'miss-records'

const DEMO_DATA = {
  'miss:13105:週2〜3回:座り仕事:事務':    { count: 12, last: '2026-08-20T10:00:00.000Z' },
  'miss:13105:週1回:軽作業:専門・技術':    { count:  7, last: '2026-08-19T14:00:00.000Z' },
  'miss:13105:月に数回:平気:販売・接客':   { count:  3, last: '2026-08-18T09:00:00.000Z' },
  'miss:13107:週2〜3回:軽作業:製造・技能': { count: 20, last: '2026-08-21T11:00:00.000Z' },
  'miss:13107:週1回:座り仕事:その他':      { count:  5, last: '2026-08-20T16:00:00.000Z' },
  'miss:13107:不定期:平気:専門・技術':     { count:  9, last: '2026-08-17T08:00:00.000Z' },
  'miss:13112:週1回:軽作業:事務':          { count: 15, last: '2026-08-22T07:00:00.000Z' },
  'miss:13112:月に数回:座り仕事:その他':   { count:  4, last: '2026-08-16T13:00:00.000Z' },
}

/**
 * ストアを初期化する。
 * localStorage に miss-records キーが存在しない場合のみデモデータを書き込む。
 */
export function initMissStore() {
  if (localStorage.getItem(STORAGE_KEY) !== null) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DATA))
}

/**
 * 空振りカウントを 1 増やして保存し、加算後の count を返す。
 *
 * @param {{ municipalityCode: string, frequency: string, physical: string, career: string }} params
 * @returns {number} 加算後の count
 */
export function incrementMiss({ municipalityCode, frequency, physical, career }) {
  const raw = localStorage.getItem(STORAGE_KEY)
  const records = raw ? JSON.parse(raw) : {}

  const key = `miss:${municipalityCode}:${frequency}:${physical}:${career}`
  const existing = records[key]
  const newCount = existing ? existing.count + 1 : 1

  records[key] = { count: newCount, last: new Date().toISOString() }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))

  return newCount
}

/**
 * 指定した区コードの空振り記録を count 降順で返す。
 *
 * @param {string} municipalityCode
 * @returns {{ frequency: string, physical: string, career: string, count: number, last: string }[]}
 */
export function getMissesByMunicipality(municipalityCode) {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  const records = JSON.parse(raw)
  const prefix = `miss:${municipalityCode}:`

  return Object.entries(records)
    .filter(([key]) => key.startsWith(prefix))
    .map(([key, value]) => {
      const parts = key.split(':')
      // parts: ['miss', municipalityCode, frequency, physical, career]
      return {
        frequency: parts[2],
        physical:  parts[3],
        career:    parts[4],
        count:     value.count,
        last:      value.last,
      }
    })
    .sort((a, b) => b.count - a.count)
}
