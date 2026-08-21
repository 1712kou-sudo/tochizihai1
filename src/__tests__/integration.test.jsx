import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchMode from '../modes/SearchMode'

const MUNICIPALITIES = [
  { code: '13105', name: '文京区' },
  { code: '13107', name: '墨田区' },
]

/** 検索条件に一致する受け皿のベースデータ */
const makeReceptacle = (overrides) => ({
  id: 'r-001',
  name: 'テスト受け皿',
  municipality_code: '13105',
  frequency_tags: ['週1回'],
  physical_tags: ['平気'],
  career_tags: ['事務'],
  field: 'テスト分野',
  role: 'テスト役割',
  address: '東京都文京区1-1',
  paid: false,
  estimated: false,
  source_name: '',
  ...overrides,
})

const MATCH_A = makeReceptacle({ id: 'r-001', name: 'テスト受け皿A' })
const MATCH_B = makeReceptacle({ id: 'r-002', name: 'テスト受け皿B' })
const NO_MATCH = makeReceptacle({
  id: 'r-003',
  name: 'マッチしない受け皿',
  municipality_code: '13107',
  frequency_tags: ['週2〜3回'],
})

/** Q1〜Q4 をすべて選択して「さがす」を押すヘルパー */
async function fillAndSearch(user) {
  await user.selectOptions(screen.getByRole('combobox'), '13105')
  await user.click(screen.getByRole('button', { name: '週1回' }))
  await user.click(screen.getByRole('button', { name: /平気/ }))
  await user.click(screen.getByRole('button', { name: '事務' }))
  await user.click(screen.getByRole('button', { name: 'さがす' }))
}

describe('統合テスト: 検索フロー（TC-I-01〜04）', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('TC-I-01: 検索 → 結果あり → 受け皿カードが2件表示される', async () => {
    const user = userEvent.setup()
    render(
      <SearchMode
        receptacles={[MATCH_A, MATCH_B, NO_MATCH]}
        municipalities={MUNICIPALITIES}
      />
    )

    await fillAndSearch(user)

    expect(screen.getByText('テスト受け皿A')).toBeInTheDocument()
    expect(screen.getByText('テスト受け皿B')).toBeInTheDocument()
  })

  test('TC-I-02: 検索 → 結果なし → EmptyResult（ゼロ件画面）が表示される', async () => {
    const user = userEvent.setup()
    render(
      <SearchMode
        receptacles={[NO_MATCH]}
        municipalities={MUNICIPALITIES}
      />
    )

    await fillAndSearch(user)

    expect(screen.getByRole('button', { name: '条件をゆるめて探す' })).toBeInTheDocument()
  })

  test('TC-I-03: 検索 → 結果なし → 空振りが localStorage に記録される', async () => {
    const user = userEvent.setup()
    render(
      <SearchMode
        receptacles={[NO_MATCH]}
        municipalities={MUNICIPALITIES}
      />
    )

    await fillAndSearch(user)

    const raw = localStorage.getItem('miss-records')
    expect(raw).not.toBeNull()
    const records = JSON.parse(raw)
    expect(records['miss:13105:週1回:平気:事務']).toBeDefined()
    expect(records['miss:13105:週1回:平気:事務'].count).toBe(1)
  })

  test('TC-I-04: 「条件をゆるめて探す」押下 → ConditionForm に戻る', async () => {
    const user = userEvent.setup()
    render(
      <SearchMode
        receptacles={[NO_MATCH]}
        municipalities={MUNICIPALITIES}
      />
    )

    await fillAndSearch(user)

    await user.click(screen.getByRole('button', { name: '条件をゆるめて探す' }))

    // ConditionForm が再表示されている（「さがす」ボタンが disabled で存在）
    expect(screen.getByRole('button', { name: 'さがす' })).toBeInTheDocument()
  })
})
