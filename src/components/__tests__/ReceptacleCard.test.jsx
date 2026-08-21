import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ReceptacleCard from '../ReceptacleCard'

const BASE_RECEPTACLE = {
  id: 'r0101',
  name: '文京地域包括支援センター',
  municipality_code: '13105',
  category: '地域包括支援センター',
  field: '見守り・相談窓口のお手伝い',
  role: '相談受付の補助・電話の見守り・資料整理',
  address: '東京都文京区本郷5-3-2',
  lat: 35.708,
  lng: 139.757,
  source: 'D-4',
  source_name: '社会福祉施設等一覧（東京都福祉局）',
  frequency_tags: ['週1回', '週2〜3回'],
  physical_tags: ['軽作業', '座り仕事'],
  career_tags: ['事務', '専門・技術', 'その他'],
  paid: false,
  estimated: false,
}

describe('ReceptacleCard', () => {
  it('TC-R-01: 施設名・分野・役割・住所が表示される', () => {
    render(<ReceptacleCard receptacle={BASE_RECEPTACLE} />)
    expect(screen.getByText('文京地域包括支援センター')).toBeInTheDocument()
    expect(screen.getByText('見守り・相談窓口のお手伝い')).toBeInTheDocument()
    expect(screen.getByText('相談受付の補助・電話の見守り・資料整理')).toBeInTheDocument()
    expect(screen.getByText('東京都文京区本郷5-3-2')).toBeInTheDocument()
  })

  it('TC-R-02: paid: true のとき「報酬あり」バッジが表示される', () => {
    render(<ReceptacleCard receptacle={{ ...BASE_RECEPTACLE, paid: true }} />)
    expect(screen.getByText('報酬あり')).toBeInTheDocument()
  })

  it('TC-R-03: paid: false のとき「報酬あり」バッジが表示されない', () => {
    render(<ReceptacleCard receptacle={{ ...BASE_RECEPTACLE, paid: false }} />)
    expect(screen.queryByText('報酬あり')).not.toBeInTheDocument()
  })

  it('TC-R-04: estimated: true のとき推定注記が表示される', () => {
    render(<ReceptacleCard receptacle={{ ...BASE_RECEPTACLE, estimated: true }} />)
    expect(screen.getByText(/推定/)).toBeInTheDocument()
  })

  it('TC-R-05: estimated: false のとき推定注記が表示されない', () => {
    render(<ReceptacleCard receptacle={{ ...BASE_RECEPTACLE, estimated: false }} />)
    expect(screen.queryByText(/推定/)).not.toBeInTheDocument()
  })
})
