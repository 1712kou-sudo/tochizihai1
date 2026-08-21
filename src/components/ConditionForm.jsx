import { useState } from 'react'

const FREQUENCIES = ['週1回', '週2〜3回', '月に数回', '不定期']

const PHYSICALS = [
  { label: '体を動かすことは平気', value: '平気' },
  { label: '軽い作業ならできる', value: '軽作業' },
  { label: '座り仕事がよい', value: '座り仕事' },
]

const CAREERS = ['事務', '専門・技術', '販売・接客', '製造・技能', 'その他']

const btnBase = 'px-4 py-3 rounded border text-base font-medium min-h-[48px] transition-colors'
const btnActive = 'bg-blue-600 text-white border-blue-600'
const btnInactive = 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'

export function ConditionForm({ municipalities, onSearch }) {
  const [municipalityCode, setMunicipalityCode] = useState('')
  const [frequency, setFrequency] = useState('')
  const [physical, setPhysical] = useState('')
  const [career, setCareer] = useState('')

  const isValid = Boolean(municipalityCode && frequency && physical && career)

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) return
    onSearch({ municipalityCode, frequency, physical, career })
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-6">
      <div>
        <label className="block text-lg font-semibold mb-2">Q1. お住まいの区は？</label>
        <select
          value={municipalityCode}
          onChange={(e) => setMunicipalityCode(e.target.value)}
          className="w-full border border-gray-300 rounded p-3 text-base"
        >
          <option value="">選んでください</option>
          {municipalities.map((m) => (
            <option key={m.code} value={m.code}>{m.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-lg font-semibold mb-2">Q2. どのくらいの頻度で活動できますか？</label>
        <div className="grid grid-cols-2 gap-2">
          {FREQUENCIES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFrequency(f)}
              className={`${btnBase} ${frequency === f ? btnActive : btnInactive}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-lg font-semibold mb-2">Q3. 体を動かすことは？</label>
        <div className="space-y-2">
          {PHYSICALS.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => setPhysical(value)}
              className={`w-full ${btnBase} ${physical === value ? btnActive : btnInactive}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-lg font-semibold mb-2">Q4. これまでのお仕事は？（1つ選ぶ）</label>
        <div className="grid grid-cols-2 gap-2">
          {CAREERS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCareer(c)}
              className={`${btnBase} ${career === c ? btnActive : btnInactive}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={!isValid}
        className={`w-full py-4 text-lg font-bold rounded ${
          isValid
            ? 'bg-orange-500 text-white hover:bg-orange-600'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        さがす
      </button>
    </form>
  )
}
