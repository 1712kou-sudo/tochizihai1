import { useEffect, useRef, useState } from 'react'
import { incrementMiss } from '../lib/missStore'

const BUILTIN_NAMES = {
  '13105': '文京区',
  '13107': '墨田区',
  '13112': '世田谷区',
}

/**
 * 検索結果ゼロ件画面（SCR-03）
 *
 * @param {{
 *   conditions: { municipalityCode: string, frequency: string, physical: string, career: string },
 *   municipalities?: { code: string, name: string }[],
 *   onRelax: () => void
 * }} props
 */
export default function EmptyResult({ conditions, municipalities, onRelax }) {
  const [count, setCount] = useState(null)
  const hasRecorded = useRef(false)

  useEffect(() => {
    if (hasRecorded.current) return
    hasRecorded.current = true
    const newCount = incrementMiss(conditions)
    setCount(newCount)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const municipalityName = (() => {
    if (municipalities) {
      const found = municipalities.find((m) => m.code === conditions.municipalityCode)
      if (found) return found.name
    }
    return BUILTIN_NAMES[conditions.municipalityCode] ?? conditions.municipalityCode
  })()

  return (
    <div className="flex flex-col items-center justify-center min-h-64 bg-amber-50 px-6 py-10 text-center rounded-2xl">
      <p className="text-xl leading-relaxed mb-2">
        申し訳ありません。いまの条件に合う受け皿は、
        <br />
        <strong>{municipalityName}</strong>には見つかりませんでした。
      </p>
      <p className="text-lg text-gray-700 mb-2">この条件は記録しました。</p>
      <p data-testid="miss-count" className="text-lg font-semibold text-blue-700 mb-2">
        同じ条件で探された方：今月 {count}人目
      </p>
      <p className="text-base text-gray-600 mb-6 leading-relaxed max-w-sm">
        この記録が溜まることで
        <br />
        「こういう受け皿が足りない」
        <br />
        という開拓リストが作られます。
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          type="button"
          onClick={onRelax}
          className="min-h-[48px] px-8 py-3 text-lg font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          条件をゆるめて探す
        </button>
        <button
          type="button"
          onClick={onRelax}
          className="min-h-[48px] px-8 py-3 text-lg font-semibold bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 active:bg-gray-400 transition-colors"
        >
          記録して終了
        </button>
      </div>
    </div>
  )
}
