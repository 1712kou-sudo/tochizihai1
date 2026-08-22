import { useEffect, useState } from 'react'
import MissRanking from '../components/MissRanking'
import GapChart from '../components/GapChart'
import { getMissesByMunicipality } from '../lib/missStore'

const LAST_MUNICIPALITY_KEY = 'open-mode-last-municipality'

/**
 * オープンモード — 社会福祉協議会職員向け 空振り傾向ダッシュボード
 *
 * @param {{ municipalities: { code: string, name: string }[] }} props
 */
export default function OpenMode({ municipalities }) {
  const defaultCode =
    localStorage.getItem(LAST_MUNICIPALITY_KEY) ??
    (municipalities[0]?.code ?? '')

  const [code, setCode] = useState(defaultCode)
  const [missRecords, setMissRecords] = useState([])
  const [careerRatio, setCareerRatio] = useState([])
  const [sourceNote, setSourceNote] = useState('')

  // 区変更時にデータを再取得
  useEffect(() => {
    if (!code) return

    // 空振り記録を同期的に取得
    setMissRecords(getMissesByMunicipality(code))

    // 職業構成比を非同期取得
    fetch(`/data/career-ratio/${code}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        setCareerRatio(data.ratio ?? [])
        setSourceNote(data.source_note ?? '')
      })
      .catch(() => {
        setCareerRatio([])
        setSourceNote('')
      })
  }, [code])

  function handleChange(e) {
    const selected = e.target.value
    localStorage.setItem(LAST_MUNICIPALITY_KEY, selected)
    setCode(selected)
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* ヘッダー操作行（印刷時は非表示） */}
      <div className="flex items-center justify-between gap-4 no-print">
        <label htmlFor="municipality-select" className="font-semibold text-base shrink-0">
          区を選ぶ
        </label>
        <select
          id="municipality-select"
          value={code}
          onChange={handleChange}
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-base"
        >
          {municipalities.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handlePrint}
          className="shrink-0 px-4 py-2 bg-gray-700 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 active:bg-gray-900 transition-colors"
        >
          印刷
        </button>
      </div>

      {/* 空振りランキング */}
      <section>
        <MissRanking municipalityCode={code} />
      </section>

      {/* ギャップグラフ */}
      <section>
        <h3 className="text-lg font-bold mb-2">職業構成比 vs 空振り傾向</h3>
        <GapChart
          municipalityCode={code}
          careerRatio={careerRatio}
          missRecords={missRecords}
          sourceNote={sourceNote}
        />
      </section>
    </div>
  )
}
