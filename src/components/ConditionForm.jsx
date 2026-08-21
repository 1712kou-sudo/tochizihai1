import { useState } from 'react'

const FREQUENCY_OPTIONS = ['週1回', '週2〜3回', '月に数回', '不定期']

const PHYSICAL_OPTIONS = [
  { label: '体を動かすことは平気', value: '平気' },
  { label: '軽い作業ならできる', value: '軽作業' },
  { label: '座り仕事がよい', value: '座り仕事' },
]

const CAREER_OPTIONS = ['事務', '専門・技術', '販売・接客', '製造・技能', 'その他']

export function ConditionForm({ municipalities, onSearch }) {
  const [municipalityCode, setMunicipalityCode] = useState('')
  const [frequency, setFrequency] = useState('')
  const [physical, setPhysical] = useState('')
  const [career, setCareer] = useState('')

  const isReady = municipalityCode && frequency && physical && career

  const handleSubmit = () => {
    onSearch({ municipalityCode, frequency, physical, career })
  }

  const activeClass = 'bg-blue-600 text-white border-blue-600'
  const inactiveClass = 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
  const btnBase = 'min-h-[48px] px-4 py-2 text-lg border rounded-lg font-medium transition-colors'

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {/* Q1: 区の選択 */}
      <div className="mb-6">
        <label className="block text-lg font-semibold mb-2">
          Q1. 働きたい区を選んでください
        </label>
        <select
          value={municipalityCode}
          onChange={(e) => setMunicipalityCode(e.target.value)}
          className="min-h-[48px] text-lg border border-gray-300 rounded-lg px-3 py-2 w-full"
        >
          <option value="">選んでください</option>
          {municipalities.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Q2: 頻度 */}
      <div className="mb-6">
        <p className="text-lg font-semibold mb-2">Q2. 働きたい頻度を教えてください</p>
        <div className="flex flex-wrap gap-3">
          {FREQUENCY_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFrequency(option)}
              className={`${btnBase} ${frequency === option ? activeClass : inactiveClass}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Q3: 体力 */}
      <div className="mb-6">
        <p className="text-lg font-semibold mb-2">Q3. 体力面で教えてください</p>
        <div className="flex flex-wrap gap-3">
          {PHYSICAL_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPhysical(option.value)}
              className={`${btnBase} ${physical === option.value ? activeClass : inactiveClass}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Q4: 職歴 */}
      <div className="mb-6">
        <p className="text-lg font-semibold mb-2">Q4. これまでの主な職歴を選んでください</p>
        <div className="flex flex-wrap gap-3">
          {CAREER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setCareer(option)}
              className={`${btnBase} ${career === option ? activeClass : inactiveClass}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* 検索ボタン */}
      <button
        type="button"
        disabled={!isReady}
        onClick={handleSubmit}
        className="min-h-[48px] px-8 py-3 text-lg font-bold rounded-lg bg-blue-600 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
      >
        さがす
      </button>
    </form>
  )
}
