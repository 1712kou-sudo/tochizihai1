import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'

// Vite（バンドラー）環境で壊れる Leaflet デフォルトアイコン URL を修正
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

/**
 * receptacles が変わるたびに地図のズームを自動調整する内部コンポーネント
 */
function BoundsUpdater({ receptacles }) {
  const map = useMap()

  useEffect(() => {
    if (receptacles.length === 0) return
    if (receptacles.length === 1) {
      map.setView([receptacles[0].lat, receptacles[0].lng], 15)
    } else {
      const bounds = receptacles.map((r) => [r.lat, r.lng])
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [map, receptacles])

  return null
}

/**
 * 受け皿リストを Leaflet 地図上にマーカー表示するコンポーネント
 * @param {{ receptacles: Array<{ id?: string|number, name: string, address?: string, lat: number, lng: number }> }} props
 */
export default function ReceptacleMap({ receptacles }) {
  if (receptacles.length === 0) return null

  const first = receptacles[0]

  return (
    <div className="mt-6">
      {/* 印刷時も地図を表示する（確定事項 U-2） */}
      <style>{`
        @media print {
          .leaflet-container {
            display: block !important;
            height: 350px !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
      <MapContainer
        center={[first.lat, first.lng]}
        zoom={13}
        style={{ height: '350px', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <BoundsUpdater receptacles={receptacles} />
        {receptacles.map((r, i) => (
          <Marker key={r.id ?? i} position={[r.lat, r.lng]}>
            <Popup>
              <strong>{r.name}</strong>
              {r.address && (
                <>
                  <br />
                  {r.address}
                </>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
