
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import { TrendingDown } from 'lucide-react'

function RemediationChart({ data }) {
  const before = data.reduce(
    (sum, item) => sum + item.before,
    0
  )

  const after = data.reduce(
    (sum, item) => sum + item.after,
    0
  )

  const reduction = before - after

  const percentage =
    before > 0
      ? ((reduction / before) * 100).toFixed(2)
      : '0.00'

  const resultColor =
    reduction > 0
      ? 'text-green-400'
      : reduction < 0
        ? 'text-red-400'
        : 'text-slate-400'

  return (
    <div className="bg-[#111a29] border border-slate-800 rounded-xl p-6 min-w-0">

      <h2 className="text-xl font-semibold text-white">
        Remediation Analysis
      </h2>

      <p className="text-sm text-slate-400 mt-2">
        Compare vulnerabilities before and after remediation
      </p>

      {data.length === 0 ? (
        <div className="h-[250px] flex items-center justify-center text-slate-400">
          No remediation comparison available.
        </div>
      ) : (
        <>
          <div className="h-[250px] mt-5">

            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263345"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                />

                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  allowDecimals={false}
                />

                <Tooltip
                  cursor={{ fill: '#ffffff08' }}
                  contentStyle={{
                    backgroundColor: '#111a29',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                  }}
                  labelStyle={{ color: '#f1f5f9' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />

                <Legend />

                <Bar
                  dataKey="before"
                  name="Before"
                  fill="#64748b"
                  radius={[4, 4, 0, 0]}
                />

                <Bar
                  dataKey="after"
                  name="After"
                  fill="#06b6d4"
                  radius={[4, 4, 0, 0]}
                />

              </BarChart>
            </ResponsiveContainer>

          </div>

          <div className="border-t border-slate-800 pt-4 mt-4 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <TrendingDown className={resultColor} />

              <div>
                <p className={`font-semibold ${resultColor}`}>
                  {reduction > 0
                    ? `${reduction} fewer findings`
                    : reduction < 0
                      ? `${Math.abs(reduction)} additional findings`
                      : 'No change in findings'}
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  {before} → {after} total findings
                </p>
              </div>

            </div>

            <p className={`text-xl font-bold ${resultColor}`}>
              {percentage}%
            </p>

          </div>
        </>
      )}

    </div>
  )
}

export default RemediationChart
