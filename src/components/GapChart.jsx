import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

/**
 * 職業構成比 vs 空振り傾向のギャップグラフ
 *
 * @param {{
 *   municipalityCode: string,
 *   careerRatio: { career: string, value: number }[],
 *   missRecords: { frequency: string, physical: string, career: string, count: number }[],
 *   sourceNote?: string,
 * }} props
 */
export default function GapChart({ careerRatio, missRecords, sourceNote }) {
  if (!careerRatio || careerRatio.length === 0) {
    return (
      <div
        data-testid="gap-chart-empty"
        className="flex items-center justify-center h-40 text-gray-500 text-sm"
      >
        データがありません
      </div>
    )
  }

  // 職歴ごとに空振り件数を集計
  const missByCareer = missRecords.reduce((acc, rec) => {
    acc[rec.career] = (acc[rec.career] ?? 0) + rec.count
    return acc
  }, {})

  // careerRatio を軸に両系列を結合
  const data = careerRatio.map(({ career, value }) => ({
    career,
    ratio: value,
    missCount: missByCareer[career] ?? 0,
  }))

  return (
    <div data-testid="gap-chart" className="w-full">
      {/* ResponsiveContainer は印刷時にも幅を確定させるため min-w を指定 */}
      <div className="print:block">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: 24, left: 88, bottom: 8 }}
          >
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="career"
              tick={{ fontSize: 12 }}
              width={80}
            />
            <Tooltip
              formatter={(value, name) =>
                name === '地域の職業構成比 (%)'
                  ? [`${value}%`, name]
                  : [value + '件', name]
              }
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar
              dataKey="ratio"
              name="地域の職業構成比 (%)"
              fill="#3b82f6"
              barSize={12}
            />
            <Bar
              dataKey="missCount"
              name="受け皿が見つからなかった件数"
              fill="#f97316"
              barSize={12}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {sourceNote && (
        <p className="mt-1 text-xs text-gray-500 text-right">{sourceNote}</p>
      )}

      <style>{`
        @media print {
          [data-testid="gap-chart"] .recharts-responsive-container {
            width: 100% !important;
            height: 300px !important;
          }
        }
      `}</style>
    </div>
  )
}
