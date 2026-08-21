/**
 * 受け皿カード
 * @param {{ receptacle: Receptacle }} props
 */
export default function ReceptacleCard({ receptacle }) {
  const { name, field, role, address, paid, estimated, source_name } = receptacle

  return (
    <div className="border rounded-xl p-5 shadow-sm bg-white">
      <h2 className="text-xl font-bold mb-1">{name}</h2>
      <p className="text-base font-medium text-blue-700 mb-2">{field}</p>
      <p className="text-base text-gray-700 mb-2">{role}</p>
      <p className="text-sm text-gray-500 mb-3">{address}</p>

      {paid && (
        <span className="inline-block text-sm font-semibold bg-green-100 text-green-800 px-3 py-1 rounded-full mr-2">
          報酬あり
        </span>
      )}

      {estimated && (
        <p className="text-xs text-gray-400 mt-3">
          ※タグは施設種別からの推定です
        </p>
      )}

      {source_name && (
        <p className="text-xs text-gray-400 mt-1">出典: {source_name}</p>
      )}
    </div>
  )
}
