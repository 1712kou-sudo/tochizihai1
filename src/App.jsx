import { useEffect, useState } from 'react'
import SearchMode from './modes/SearchMode'
import OpenMode from './modes/OpenMode'
import { initMissStore } from './lib/missStore'

const TABS = [
  { id: 'search', label: 'さがす' },
  { id: 'open',   label: 'ひらく' },
]

export default function App() {
  const [mode, setMode] = useState('search')
  const [municipalities, setMunicipalities] = useState([])
  const [receptacles, setReceptacles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initMissStore()

    Promise.all([
      fetch('/data/municipalities.json').then((r) => r.json()),
      fetch('/data/receptacles.json').then((r) => r.json()).catch(() => []),
    ]).then(([munis, recs]) => {
      setMunicipalities(munis)
      setReceptacles(recs)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500 text-lg">
        データを読み込み中…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SCR-00 共通ヘッダー（印刷時は非表示） */}
      <header
        className="no-print sticky top-0 z-10"
        style={{ backgroundColor: '#1e3a5f' }}
      >
        <div className="max-w-2xl mx-auto px-4 py-3">
          <p className="text-white font-bold mb-2" style={{ fontSize: '22px' }}>
            まちの受け皿マップ
          </p>
          <nav className="flex gap-2">
            {TABS.map((tab) => {
              const isActive = mode === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={
                    isActive
                      ? 'px-5 py-1.5 rounded font-semibold text-lg bg-white text-[#1e3a5f]'
                      : 'px-5 py-1.5 rounded font-semibold text-lg text-white/70 hover:text-white/90'
                  }
                  aria-current={isActive ? 'page' : undefined}
                >
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        {mode === 'search' && (
          <SearchMode
            receptacles={receptacles}
            municipalities={municipalities}
          />
        )}
        {mode === 'open' && (
          <OpenMode municipalities={municipalities} />
        )}
      </main>
    </div>
  )
}
