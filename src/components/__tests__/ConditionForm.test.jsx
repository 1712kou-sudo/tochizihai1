import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConditionForm } from '../ConditionForm'

const MUNICIPALITIES = [
  { code: '13105', name: '文京区' },
  { code: '13107', name: '墨田区' },
]

describe('ConditionForm', () => {
  test('TC-C-01: 初期表示では「さがす」ボタンが disabled', () => {
    render(<ConditionForm municipalities={MUNICIPALITIES} onSearch={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'さがす' })).toBeDisabled()
  })

  test('TC-C-02: 4問すべて選択すると「さがす」ボタンが有効になる', async () => {
    const user = userEvent.setup()
    render(<ConditionForm municipalities={MUNICIPALITIES} onSearch={vi.fn()} />)

    await user.selectOptions(screen.getByRole('combobox'), '13105')
    await user.click(screen.getByRole('button', { name: '週1回' }))
    await user.click(screen.getByRole('button', { name: /平気/ }))
    await user.click(screen.getByRole('button', { name: '事務' }))

    expect(screen.getByRole('button', { name: 'さがす' })).not.toBeDisabled()
  })

  test('TC-C-03: 選択したボタンにアクティブスタイルが適用され、他のボタンには適用されない', async () => {
    const user = userEvent.setup()
    render(<ConditionForm municipalities={MUNICIPALITIES} onSearch={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: '週1回' }))

    expect(screen.getByRole('button', { name: '週1回' }).className).toContain('bg-blue-600')
    for (const label of ['週2〜3回', '月に数回', '不定期']) {
      expect(screen.getByRole('button', { name: label }).className).not.toContain('bg-blue-600')
    }
  })

  test('TC-C-04: フォーム送信時に正しい条件が onSearch コールバックに渡される', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<ConditionForm municipalities={MUNICIPALITIES} onSearch={onSearch} />)

    await user.selectOptions(screen.getByRole('combobox'), '13105')
    await user.click(screen.getByRole('button', { name: '週1回' }))
    await user.click(screen.getByRole('button', { name: /平気/ }))
    await user.click(screen.getByRole('button', { name: '事務' }))
    await user.click(screen.getByRole('button', { name: 'さがす' }))

    expect(onSearch).toHaveBeenCalledOnce()
    expect(onSearch).toHaveBeenCalledWith({
      municipalityCode: '13105',
      frequency: '週1回',
      physical: '平気',
      career: '事務',
    })
  })
})
