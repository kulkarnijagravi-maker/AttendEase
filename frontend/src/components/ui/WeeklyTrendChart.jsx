import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function getPointColor(pct, targetPercent) {
  if (pct >= 80) return '#512B36'
  if (pct >= targetPercent) return '#914F60'
  return '#9B3636'
}

export default function WeeklyTrendChart({ data = [], targetPercent = 75, subjectName = '' }) {
  const hasData = data.length > 0

  return (
    <section
      aria-labelledby="weekly-trend-heading"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col gap-gutter-md"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div>
          <h2 id="weekly-trend-heading" className="font-headline text-title-lg text-light-primary">
            Weekly attendance trend
          </h2>
          <p className="text-body-sm text-light-on-surface-variant">
            Cumulative percentage across recorded weeks{subjectName ? ` for ${subjectName}` : ''}
          </p>
        </div>
        <span className="font-mono text-mono-md text-light-primary tabular-nums">
          Target: {targetPercent}%
        </span>
      </div>

      <div className="relative w-full h-52">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart
            data={hasData ? data : []}
            margin={{ top: 16, right: 20, left: -12, bottom: 8 }}
          >
            <CartesianGrid vertical={false} stroke="#EAE0DC" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              axisLine={{ stroke: '#EAE0DC' }}
              tickLine={false}
              tick={{ fill: '#6B6165', fontSize: 12, fontFamily: 'Inter, sans-serif' }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, targetPercent, 100]}
              tickFormatter={(value) => `${value}%`}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6B6165', fontSize: 11, fontFamily: 'Source Code Pro, monospace' }}
            />
            <ReferenceLine
              y={targetPercent}
              stroke="#914F60"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #EAE0DC',
                borderRadius: '8px',
                color: '#292329',
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                boxShadow: '0 10px 30px rgba(41, 35, 41, 0.08)',
              }}
              formatter={(value) => [`${value}%`, 'Cumulative']}
            />
            <Line
              type="monotone"
              dataKey="percentage"
              stroke="#512B36"
              strokeWidth={3}
              dot={(props) => {
                const { cx, cy, payload } = props
                if (cx == null || cy == null) return null
                return (
                  <circle
                    key={payload.label}
                    cx={cx}
                    cy={cy}
                    r={5}
                    fill={getPointColor(payload.percentage, targetPercent)}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                )
              }}
              activeDot={{ r: 6, fill: '#512B36' }}
            />
          </LineChart>
        </ResponsiveContainer>

        {!hasData && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8">
            <div className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-surface-container-lowest/95 border border-light-outline-variant text-center max-w-sm">
              <p className="font-label text-label-md text-light-on-surface">
                No weekly history yet
              </p>
              <p className="text-body-sm text-light-on-surface-variant">
                Weekly trend data will appear here once dated class logs are recorded.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
