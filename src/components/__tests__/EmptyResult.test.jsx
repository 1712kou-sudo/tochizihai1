import { render, screen, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import EmptyResult from '../EmptyResult'

const CONDITIONS = {
  municipalityCode: '13105',
  frequency: '週2〜3回',
  physical: '座り仕事',
  career: '事務',
}
const STORAGE_KEY = 'miss-records'
const MISS_KEY = 'miss:13105:週2〜3回:座り仕事:事務'

beforeEach(() => localStorage.clear())
afterEach(() => localStorage.clear())

describe('EmptyResult', () => {
  it('TC-E-01: 区名が正しく表示される', () => {
    render(<EmptyResult conditions={CONDITIONS} onRelax={() => {}} />)
    expect(screen.getByText(/文京区/)).toBeInTheDocument()
  })

  it('TC-E-02: 表示時に自動的に空振りカウントが記録される', () => {
    // localStorage は空の状態（beforeEach で clear 済み）
    render(<EmptyResult conditions={CONDITIONS} onRelax={() => {}} />)

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(stored[MISS_KEY].count).toBe(1)
  })

  it('TC-E-03: 「N人目」に累計カウントが表示される', () => {
    // 事前に count: 11 をセット → render 後に 12 になるはず
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ [MISS_KEY]: { count: 11, last: '2026-08-01T00:00:00.000Z' } })
    )

    render(<EmptyResult conditions={CONDITIONS} onRelax={() => {}} />)

    expect(screen.getByTestId('miss-count').textContent).toMatch(/12/)
  })

  it('TC-E-04: 同じ条件で2回表示すると「N人目」が 1 増える', () => {
    // 1回目 render
    const { unmount } = render(<EmptyResult conditions={CONDITIONS} onRelax={() => {}} />)
    const text1 = screen.getByTestId('miss-count').textContent
    const match1 = text1.match(/(\d+)人目/)
    expect(match1).not.toBeNull()
    const count1 = parseInt(match1[1], 10)
    unmount()

    // 2回目 render
    render(<EmptyResult conditions={CONDITIONS} onRelax={() => {}} />)
    const text2 = screen.getByTestId('miss-count').textContent
    const match2 = text2.match(/(\d+)人目/)
    expect(match2).not.toBeNull()
    const count2 = parseInt(match2[1], 10)

    expect(count2).toBe(count1 + 1)
  })

  it('TC-E-05: 「条件をゆるめて探す」押下で onRelax が呼ばれる', () => {
    const onRelax = vi.fn()
    render(<EmptyResult conditions={CONDITIONS} onRelax={onRelax} />)

    fireEvent.click(screen.getByRole('button', { name: '条件をゆるめて探す' }))

    expect(onRelax).toHaveBeenCalledTimes(1)
  })

  it('TC-E-06: 「記録して終了」押下で onRelax が呼ばれる', () => {
    const onRelax = vi.fn()
    render(<EmptyResult conditions={CONDITIONS} onRelax={onRelax} />)

    fireEvent.click(screen.getByRole('button', { name: '記録して終了' }))

    expect(onRelax).toHaveBeenCalledTimes(1)
  })
})
