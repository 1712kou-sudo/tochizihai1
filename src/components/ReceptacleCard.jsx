/**
 * 受け皿カード
 * @param {{ receptacle: Object }} props
 */
export default function ReceptacleCard({ receptacle }) {
  const { name, field, role, address, paid, estimated, source_name } = receptacle

  return (
    <article className="border border-gray-200 rounded-2xl p-6 shadow-sm bg-white">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h2 className="text-xl font-bold text-gray-900">{name}</h2>
        {paid && (
          <span className="shrink-0 text-sm font-semibold bg-green-100 text-green-800 px-3 py-1 rounded-full">
            報酬あり
          </span>
        )}
      </div>
      <p className="text-base font-medium text-blue-700 mb-2">{field}</p>
      <p className="text-base text-gray-700 mb-4">{role}</p>
      <p className="text-sm text-gray-500 mb-4">{address}</p>
      {estimated && (
        <p className="text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-lg mb-3">
          ※ 活動内容は施設種別からの推定です
        </p>
      )}
      {source_name && (
        <p className="text-xs text-gray-400">出典：{source_name}</p>
      )}
    </article>
  )
}
