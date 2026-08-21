import { useEffect, useState } from 'react'
import { getMissesByMunicipality } from '../lib/missStore'

const MAX_DISPLAY = 10

/**
 * 空振りランキング
 * @param {{ municipalityCode: string }} props
 */
export default function MissRanking({ municipalityCode }) {
  const [records, setRecords] = useState([])

  useEffect(() => {
    const data = getMissesByMunicipality(municipalityCode)
    setRecords(data.slice(0, MAX_DISPLAY))
  }, [municipalityCode])

  if (records.length === 0) {
    return (
      <p className="text-gray-500 text-base py-6 text-center">
        まだ記録がありません
      </p>
    )
  }

  return (
    <ol className="divide-y">
      {records.map((r, i) => (
        <li key={i} className="py-3 flex justify-between items-center">
          <span className="text-sm text-gray-700">
            {r.frequency} ／ {r.physical} ／ {r.career}
          </span>
          <span className="text-sm font-bold text-blue-700">{r.count}件</span>
        </li>
      ))}
    </ol>
  )
}
