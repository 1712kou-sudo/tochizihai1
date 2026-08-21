import { useEffect, useState } from 'react'
import { incrementMiss } from '../lib/missStore'

const MUNICIPALITY_NAMES = {
  '13105': '文京区',
  '13107': '墨田区',
  '13112': '世田谷区',
}

/**
 * 検索結果ゼロ件画面
 *
 * @param {{ conditions: { municipalityCode: string, frequency: string, physical: string, career: string }, onRelax: () => void }} props
 */
export default function EmptyResult({ conditions, onRelax }) {
  const [count, setCount] = useState(null)

  useEffect(() => {
    const newCount = incrementMiss(conditions)
    setCount(newCount)
  }, [conditions])

  const municipalityName = MUNICIPALITY_NAMES[conditions.municipalityCode] ?? conditions.municipalityCode

  return (
    <div className="flex flex-col items-center justify-center min-h-64 px-6 py-10 text-center">
      <p className="text-lg leading-relaxed mb-2">
        申し訳ありません。いまの条件に合う受け皿は、<strong>{municipalityName}</strong>には見つかりませんでした。
      </p>
      <p className="text-base text-gray-600 mb-2">
        この条件は記録しました。より良いマッチングのために活用されます。
      </p>
      {count !== null && (
        <p data-testid="miss-count" className="text-base text-blue-700 mb-6">
          同じ条件で探された方：今月 {count}人目
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          type="button"
          onClick={onRelax}
          className="px-8 py-4 text-lg font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          条件をゆるめて探す
        </button>
        <button
          type="button"
          onClick={onRelax}
          className="px-8 py-4 text-lg font-semibold bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 active:bg-gray-400 transition-colors"
        >
          記録して終了
        </button>
      </div>
    </div>
  )
}
