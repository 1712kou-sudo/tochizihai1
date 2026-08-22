import { useEffect, useState } from 'react'
import { getMissesByMunicipality } from '../lib/missStore'

const MAX_DISPLAY = 10

/** 順位バッジのスタイルを返す */
function getRankStyle(index) {
  if (index === 0) return 'text-yellow-500 font-extrabold text-base'
  if (index === 1) return 'text-gray-400 font-extrabold text-base'
  if (index === 2) return 'text-amber-600 font-extrabold text-base'
  return 'text-gray-400 font-bold text-sm'
}

/** 上位3位の行背景色 */
function getRowStyle(index) {
  if (index === 0) return 'bg-yellow-50 border-l-4 border-yellow-400'
  if (index === 1) return 'bg-gray-50 border-l-4 border-gray-300'
  if (index === 2) return 'bg-amber-50 border-l-4 border-amber-400'
  return ''
}

export default function MissRanking({ municipalityCode }) {
  const [records, setRecords] = useState([])

  useEffect(() => {
    const data = getMissesByMunicipality(municipalityCode)
    setRecords(data.slice(0, MAX_DISPLAY))
  }, [municipalityCode])

  return (
    <section aria-label="空振りランキング">
      <h3 className="text-lg font-bold mb-1">見つからなかった条件 TOP 10</h3>
      <p className="text-xs text-amber-700 mb-3">※ デモデータを含みます</p>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-10 h-10 mb-3 opacity-40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-gray-500 text-center">まだ記録がありません</p>
          <p className="text-xs text-gray-400 mt-1">空振り記録が蓄積されると、ここに表示されます</p>
        </div>
      ) : (
        <ol className="divide-y divide-gray-100" aria-label="空振り条件ランキング一覧">
          {records.map((r, i) => (
            <li
              key={i}
              className={`py-3 px-2 flex items-center gap-3 rounded-sm ${getRowStyle(i)}`}
            >
              {/* 順位 */}
              <span
                className={`w-7 shrink-0 text-center ${getRankStyle(i)}`}
                aria-label={`${i + 1}位`}
              >
                {i + 1}
              </span>

              {/* 条件テキスト */}
              <span className="flex-1 text-sm text-gray-700 leading-snug">
                {r.frequency}
                <span className="mx-1 text-gray-400">×</span>
                {r.physical}
                <span className="mx-1 text-gray-400">×</span>
                {r.career}
              </span>

              {/* 件数 */}
              <span className="shrink-0 text-right">
                <span className="text-lg font-extrabold text-blue-700 tabular-nums">
                  {r.count}
                </span>
                <span className="text-xs text-blue-500 ml-0.5">件</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
