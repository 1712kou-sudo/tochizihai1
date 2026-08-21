/**
 * ReceptacleCard — 受け皿カード表示
 *
 * SCR-02 の画面設計に基づき、マッチした受け皿の詳細情報を1件分表示する。
 * シニア向けの視認性（コントラスト・余白・行間）に配慮している。
 *
 * @param {{ receptacle: {
 *   name: string,
 *   field: string,
 *   role: string,
 *   address: string,
 *   paid: boolean,
 *   estimated: boolean,
 *   source_name: string,
 *   category: string,
 *   frequency_tags: string[],
 *   physical_tags: string[],
 *   career_tags: string[],
 * }}} props
 */
export default function ReceptacleCard({ receptacle }) {
  const { name, field, role, address, paid, estimated, source_name } = receptacle

  return (
    <article
      className="border border-gray-200 rounded-2xl p-6 shadow-sm bg-white hover:shadow-md transition-shadow print:shadow-none print:border-gray-400"
      aria-label={`${name}の情報`}
    >
      {/* ヘッダー行: 施設名 + 報酬バッジ */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h2 className="text-xl font-bold text-gray-900 leading-snug">{name}</h2>
        {paid && (
          <span
            className="shrink-0 text-sm font-semibold bg-green-100 text-green-800 px-3 py-1 rounded-full border border-green-200"
            aria-label="報酬あり"
          >
            報酬あり
          </span>
        )}
      </div>

      {/* 分野 */}
      <p className="text-base font-medium text-blue-700 mb-2 leading-relaxed">{field}</p>

      {/* 役割 */}
      <p className="text-base text-gray-700 mb-4 leading-relaxed">{role}</p>

      {/* 住所 */}
      <p className="text-sm text-gray-500 mb-4 leading-relaxed">{address}</p>

      {/* 推定注記 */}
      {estimated && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg mb-3 leading-relaxed">
          ※ 活動内容は施設種別からの推定です
        </p>
      )}

      {/* 出典 */}
      {source_name && (
        <p className="text-xs text-gray-400 leading-relaxed">出典：{source_name}</p>
      )}
    </article>
  )
}
