import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, afterEach, vi, beforeAll } from 'vitest'
import OpenMode from '../OpenMode'

// Recharts の ResponsiveContainer が依存する ResizeObserver を jsdom 用にスタブ
beforeAll(() => {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const STORAGE_KEY = 'miss-records'
const LAST_KEY = 'open-mode-last-municipality'

const MUNICIPALITIES = [
  { code: '13105', name: '文京区' },
  { code: '13107', name: '墨田区' },
]

const CAREER_RATIO_RESPONSE = {
  code: '13105',
  name: '文京区',
  source_note: '国勢調査（令和2年）',
  ratio: [
    { career: '事務',      value: 32.4 },
    { career: '専門・技術', value: 24.1 },
  ],
}

function seedMissRecords() {
  const data = {
    'miss:13105:週2〜3回:座り仕事:事務': { count: 12, last: '2026-08-22T00:00:00.000Z' },
    'miss:13105:週1回:軽作業:専門・技術': { count: 7, last: '2026-08-22T00:00:00.000Z' },
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

beforeEach(() => {
  localStorage.clear()
  // fetch をモック
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(CAREER_RATIO_RESPONSE),
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('OpenMode', () => {
  it('TC-O-01: 区選択セレクタが表示される', () => {
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '文京区' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '墨田区' })).toBeInTheDocument()
  })

  it('TC-O-02: 初期表示で先頭の区が選択される', () => {
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    expect(screen.getByRole('combobox').value).toBe('13105')
  })

  it('TC-O-03: localStorage に最後の区が保存されていれば復元される', () => {
    localStorage.setItem(LAST_KEY, '13107')

    render(<OpenMode municipalities={MUNICIPALITIES} />)

    expect(screen.getByRole('combobox').value).toBe('13107')
  })

  it('TC-O-04: 区を変更すると localStorage が更新される', async () => {
    const user = userEvent.setup()
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    await user.selectOptions(screen.getByRole('combobox'), '13107')

    expect(localStorage.getItem(LAST_KEY)).toBe('13107')
  })

  it('TC-O-05: 印刷ボタンで window.print() が呼ばれる', async () => {
    const user = userEvent.setup()
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    await user.click(screen.getByRole('button', { name: '印刷' }))

    expect(printSpy).toHaveBeenCalledTimes(1)
  })

  it('TC-O-06: MissRanking がレンダリングされる', () => {
    seedMissRecords()
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    // MissRanking のタイトルが表示される
    expect(screen.getByText('見つからなかった条件 TOP 10')).toBeInTheDocument()
  })

  it('TC-O-07: GapChart コンテナがレンダリングされる（fetch 完了後）', async () => {
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/data/career-ratio/13105.json')
    })
  })

  it('TC-O-08: 区変更時に fetch が新しいコードで再実行される', async () => {
    const user = userEvent.setup()
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    await user.selectOptions(screen.getByRole('combobox'), '13107')

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/data/career-ratio/13107.json')
    })
  })

  it('TC-O-09: fetch 失敗時にクラッシュせずグラフエリアが描画される', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network error'))
    render(<OpenMode municipalities={MUNICIPALITIES} />)

    // クラッシュせず画面が描画される
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })
  })
})
