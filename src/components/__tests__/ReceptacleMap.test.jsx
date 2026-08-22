import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ReceptacleMap from '../ReceptacleMap'

// --- モック定義 ---

const mockSetView = vi.fn()
const mockFitBounds = vi.fn()
const mockMap = { setView: mockSetView, fitBounds: mockFitBounds }

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => null,
  Marker: ({ children, position }) => (
    <div
      data-testid="marker"
      data-lat={position[0]}
      data-lng={position[1]}
    >
      {children}
    </div>
  ),
  Popup: ({ children }) => <div data-testid="popup">{children}</div>,
  useMap: () => mockMap,
}))

vi.mock('leaflet/dist/leaflet.css', () => ({}))
vi.mock('leaflet/dist/images/marker-icon.png', () => ({ default: 'marker-icon.png' }))
vi.mock('leaflet/dist/images/marker-icon-2x.png', () => ({ default: 'marker-icon-2x.png' }))
vi.mock('leaflet/dist/images/marker-shadow.png', () => ({ default: 'marker-shadow.png' }))
vi.mock('leaflet', () => ({
  default: {
    Icon: {
      Default: {
        prototype: { _getIconUrl: vi.fn() },
        mergeOptions: vi.fn(),
      },
    },
  },
}))

// --- テストデータ ---

const SINGLE = [
  { id: 'a', name: '○○センター', address: '東京都文京区本郷1-1-1', lat: 35.7281, lng: 139.7537 },
]

const MULTI = [
  { id: 'a', name: '○○センター', address: '東京都文京区本郷1-1-1', lat: 35.7281, lng: 139.7537 },
  { id: 'b', name: '△△支援センター', address: '東京都文京区湯島2-2-2', lat: 35.7073, lng: 139.7727 },
  { id: 'c', name: '□□施設', address: '東京都文京区小石川3-3-3', lat: 35.7176, lng: 139.7452 },
]

// ---

beforeEach(() => {
  mockSetView.mockClear()
  mockFitBounds.mockClear()
})

describe('ReceptacleMap', () => {
  it('TC-M-01: receptacles が空のとき地図を表示しない', () => {
    const { container } = render(<ReceptacleMap receptacles={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('TC-M-02: receptacles が1件以上のとき MapContainer を表示する', () => {
    render(<ReceptacleMap receptacles={SINGLE} />)
    expect(screen.getByTestId('map-container')).toBeInTheDocument()
  })

  it('TC-M-03: receptacles の数だけマーカーが表示される', () => {
    render(<ReceptacleMap receptacles={MULTI} />)
    expect(screen.getAllByTestId('marker')).toHaveLength(MULTI.length)
  })

  it('TC-M-04: 各マーカーに正しい緯度経度が設定される', () => {
    render(<ReceptacleMap receptacles={MULTI} />)
    const markers = screen.getAllByTestId('marker')
    MULTI.forEach((r, i) => {
      expect(markers[i]).toHaveAttribute('data-lat', String(r.lat))
      expect(markers[i]).toHaveAttribute('data-lng', String(r.lng))
    })
  })

  it('TC-M-05: マーカーのポップアップに施設名が表示される', () => {
    render(<ReceptacleMap receptacles={SINGLE} />)
    expect(screen.getByTestId('popup')).toHaveTextContent(SINGLE[0].name)
  })

  it('TC-M-06: マーカーのポップアップに住所が表示される', () => {
    render(<ReceptacleMap receptacles={SINGLE} />)
    expect(screen.getByTestId('popup')).toHaveTextContent(SINGLE[0].address)
  })

  it('TC-M-07: 1件のとき setView が zoom 15 で呼ばれる', () => {
    render(<ReceptacleMap receptacles={SINGLE} />)
    expect(mockSetView).toHaveBeenCalledWith([SINGLE[0].lat, SINGLE[0].lng], 15)
    expect(mockFitBounds).not.toHaveBeenCalled()
  })

  it('TC-M-08: 複数件のとき fitBounds が呼ばれ setView は呼ばれない', () => {
    render(<ReceptacleMap receptacles={MULTI} />)
    expect(mockFitBounds).toHaveBeenCalledTimes(1)
    expect(mockFitBounds).toHaveBeenCalledWith(
      MULTI.map((r) => [r.lat, r.lng]),
      expect.objectContaining({ padding: [40, 40] })
    )
    expect(mockSetView).not.toHaveBeenCalled()
  })

  it('TC-M-09: address なしの受け皿でもポップアップに施設名が表示される', () => {
    const noAddr = [{ id: 'x', name: '住所なし施設', lat: 35.7, lng: 139.7 }]
    render(<ReceptacleMap receptacles={noAddr} />)
    expect(screen.getByTestId('popup')).toHaveTextContent('住所なし施設')
  })
})
