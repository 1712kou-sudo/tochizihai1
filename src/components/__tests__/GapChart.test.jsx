import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeAll, vi } from 'vitest'
import GapChart from '../GapChart'

// Recharts の ResponsiveContainer が依存する ResizeObserver を jsdom 用にスタブ
beforeAll(() => {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const CAREER_RATIO = [
  { career: '事務',      value: 32.4 },
  { career: '専門・技術', value: 24.1 },
  { career: '販売・接客', value: 16.8 },
  { career: '製造・技能', value: 10.2 },
  { career: 'その他',    value: 16.5 },
]

const MISS_RECORDS = [
  { frequency: '週2〜3回', physical: '座り仕事', career: '事務',      count: 12 },
  { frequency: '週1回',    physical: '軽作業',   career: '専門・技術', count: 7  },
  { frequency: '月に数回', physical: '平気',     career: '事務',      count: 3  },
  { frequency: '不定期',   physical: '軽作業',   career: 'その他',     count: 5  },
]

describe('GapChart', () => {
  it('TC-G-01: careerRatio が空のときフォールバック表示', () => {
    render(<GapChart careerRatio={[]} missRecords={[]} />)

    expect(screen.getByTestId('gap-chart-empty')).toBeInTheDocument()
    expect(screen.queryByTestId('gap-chart')).not.toBeInTheDocument()
  })

  it('TC-G-02: careerRatio が null のときフォールバック表示', () => {
    render(<GapChart careerRatio={null} missRecords={[]} />)

    expect(screen.getByTestId('gap-chart-empty')).toBeInTheDocument()
  })

  it('TC-G-03: データが存在するときグラフコンテナが描画される', () => {
    render(<GapChart careerRatio={CAREER_RATIO} missRecords={MISS_RECORDS} />)

    expect(screen.getByTestId('gap-chart')).toBeInTheDocument()
    expect(screen.queryByTestId('gap-chart-empty')).not.toBeInTheDocument()
  })

  it('TC-G-04: sourceNote が指定されたとき出典注記が表示される', () => {
    const note = '国勢調査（令和2年）・全国の職業構成比に基づく推計'
    render(<GapChart careerRatio={CAREER_RATIO} missRecords={MISS_RECORDS} sourceNote={note} />)

    expect(screen.getByText(note)).toBeInTheDocument()
  })

  it('TC-G-05: sourceNote が省略されたとき出典注記は表示されない', () => {
    render(<GapChart careerRatio={CAREER_RATIO} missRecords={MISS_RECORDS} />)

    // 出典注記要素が存在しないこと
    expect(screen.queryByText(/国勢調査/)).not.toBeInTheDocument()
  })

  it('TC-G-06: missRecords が空でもグラフが描画される（missCount=0 扱い）', () => {
    render(<GapChart careerRatio={CAREER_RATIO} missRecords={[]} />)

    expect(screen.getByTestId('gap-chart')).toBeInTheDocument()
  })
})
