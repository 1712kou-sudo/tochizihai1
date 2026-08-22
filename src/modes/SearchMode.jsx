import { useState } from 'react'
import { ConditionForm } from '../components/ConditionForm'
import EmptyResult from '../components/EmptyResult'
import ReceptacleCard from '../components/ReceptacleCard'
import ReceptacleMap from '../components/ReceptacleMap'
import { matchReceptacles } from '../lib/match'

/**
 * 検索モード — 条件入力 → マッチング → 結果表示 のフローを管理する
 *
 * @param {{ receptacles: Object[], municipalities: { code: string, name: string }[] }} props
 */
export default function SearchMode({ receptacles, municipalities }) {
  const [view, setView] = useState('form') // 'form' | 'results' | 'empty'
  const [results, setResults] = useState([])
  const [conditions, setConditions] = useState(null)

  function handleSearch(conds) {
    const matched = matchReceptacles(receptacles, conds)
    setConditions(conds)
    setResults(matched)
    setView(matched.length > 0 ? 'results' : 'empty')
  }

  function handleRelax() {
    setView('form')
    setResults([])
    setConditions(null)
  }

  if (view === 'form') {
    return <ConditionForm municipalities={municipalities} onSearch={handleSearch} />
  }

  if (view === 'empty') {
    return <EmptyResult conditions={conditions} onRelax={handleRelax} />
  }

  const mappableResults = results.filter((r) => r.lat != null && r.lng != null)

  return (
    <div className="space-y-4 p-4">
      {results.map((r) => (
        <ReceptacleCard key={r.id} receptacle={r} />
      ))}
      <ReceptacleMap receptacles={mappableResults} />
      <button
        type="button"
        onClick={handleRelax}
        className="w-full py-3 text-base font-semibold bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200"
      >
        もう一度探す
      </button>
    </div>
  )
}
