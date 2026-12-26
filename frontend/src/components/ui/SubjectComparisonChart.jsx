import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatAttendancePercentage } from '../../utils/attendance'

function getBarColor(pct, targetPercent) {
  if (pct < targetPercent) return '#C99A8E'
  if (pct >= 80) return '#512B36'
  return '#914F60'
}

export default function SubjectComparisonChart({ subjects = [], targetPercent = 75 }) {
  const safeThreshold = Math.max(80, targetPercent)
  const chartData = subjects
    .filter((subject) => subject.total > 0)
    .map((subject) => ({
      id: subject.id,
      name: subject.name,
      percentage: (subject.attended / subject.total) * 100,
      ratio: `${subject.attended}/${subject.total}`,
    }))

  const hasData = chartData.length > 0

  return (
    <section
      aria-labelledby="chart-heading"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-[var(--shadow-card)] flex flex-col gap-gutter-md"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div>
          <h2 id="chart-heading" className="font-headline text-title-lg text-light-primary">
            Subject attendance comparison
          </h2>
          <p className="text-body-sm text-light-on-surface-variant">
            Percentage standing vs. {targetPercent}% target threshold
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md text-label-sm text-light-on-surface-variant">
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-light-primary" aria-hidden="true" />
            Safe (≥{safeThreshold}%)
          </span>
          {targetPercent < 80 && (
            <span className="inline-flex items-center gap-gutter-xs">
              <span
                className="w-2.5 h-2.5 rounded-full bg-light-primary-container"
                aria-hidden="true"
              />
              {Number.isInteger(targetPercent)
                ? `Caution (${targetPercent}–79%)`
                : 'Caution (at target, below 80%)'}
            </span>
          )}
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-dusty-rose" aria-hidden="true" />
            Low (&lt;{targetPercent}%)
          </span>
        </div>
      </div>

      <div className="relative w-full h-56">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={hasData ? chartData : []}
            margin={{ top: 20, right: 16, left: -12, bottom: 8 }}
          >
            <CartesianGrid vertical={false} stroke="#EAE0DC" strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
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
              cursor={{ fill: '#F5EDE6', opacity: 0.6 }}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #EAE0DC',
                borderRadius: '8px',
                color: '#292329',
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                boxShadow: '0 10px 30px rgba(41, 35, 41, 0.08)',
              }}
              formatter={(value, _name, item) => [
                `${formatAttendancePercentage(value, targetPercent)} (${item.payload.ratio})`,
                'Attendance',
              ]}
            />
            <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={72}>
              {chartData.map((entry) => (
                <Cell key={entry.id ?? entry.name} fill={getBarColor(entry.percentage, targetPercent)} />
              ))}
              <LabelList
                dataKey="percentage"
                position="top"
                formatter={(value) => formatAttendancePercentage(value, targetPercent)}
                style={{
                  fill: '#292329',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: 'DM Sans, sans-serif',
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {!hasData && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8">
            <div className="px-gutter-md py-gutter-sm rounded-[8px] bg-light-surface-container-lowest/95 border border-light-outline-variant text-center">
              <p className="font-label text-label-md text-light-on-surface">
                No subject data yet
              </p>
              <p className="text-body-sm text-light-on-surface-variant">
                Add subjects with recorded classes to populate the chart.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
