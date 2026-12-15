import { memo, useMemo } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DAY, formatDayHour, formatHour } from '@/lib/time'
import type { OccupancyPoint } from '@/types/api'
import { ChartTooltip } from './ChartTooltip'
import { axisProps, chartColors } from './theme'
import s from './charts.module.css'

interface Props {
  data: OccupancyPoint[]
  /** Previous period, shifted onto the current time axis for comparison. */
  compare?: OccupancyPoint[]
  compareOffset?: number
  timezone: string
  /** Appended live point from the socket feed, if any. */
  live?: { ts: number; value: number } | null
  showLive: boolean
}

function OccupancyChartImpl({ data, compare, compareOffset = 0, timezone, live, showLive }: Props) {
  const rows = useMemo(() => {
    const map = new Map<number, { ts: number; value?: number; previous?: number }>()
    data.forEach((p) => map.set(p.ts, { ts: p.ts, value: p.value }))
    compare?.forEach((p) => {
      const ts = p.ts + compareOffset
      map.set(ts, { ...(map.get(ts) ?? { ts }), previous: p.value })
    })
    if (showLive && live) {
      const last = data[data.length - 1]
      if (!last || live.ts > last.ts) map.set(live.ts, { ...(map.get(live.ts) ?? { ts: live.ts }), value: live.value })
    }
    return [...map.values()].sort((a, b) => a.ts - b.ts)
  }, [data, compare, compareOffset, live, showLive])

  const span = rows.length > 1 ? rows[rows.length - 1].ts - rows[0].ts : 0
  const fmtTick = (ts: number) => (span > DAY * 1.5 ? formatDayHour(ts, timezone) : formatHour(ts, timezone))
  const liveTs = showLive ? (live?.ts ?? rows[rows.length - 1]?.ts) : undefined

  return (
    <div className={s.wrap} role="img" aria-label="Occupancy over time">
      <ResponsiveContainer>
        <ComposedChart data={rows} margin={{ top: 16, right: 16, bottom: 4, left: 4 }}>
          <defs>
            <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartColors.occupancy} stopOpacity={0.22} />
              <stop offset="100%" stopColor={chartColors.occupancy} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="ts" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={fmtTick} minTickGap={36} {...axisProps} />
          <YAxis allowDecimals={false} width={56} {...axisProps} axisLine={false} label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 0, dx: -2, fill: chartColors.axis, fontSize: 12 }} />
          <Tooltip
            content={(p) => <ChartTooltip {...p} formatLabel={(ts) => formatDayHour(ts, timezone)} />}
            cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
          />
          {compare && compare.length > 0 && (
            <Line dataKey="previous" name="Previous period" stroke={chartColors.compare} strokeWidth={1.5} strokeDasharray="4 4" dot={false} connectNulls isAnimationActive={false} />
          )}
          <Area
            dataKey="value"
            name="Occupancy"
            type="monotone"
            stroke={chartColors.occupancy}
            strokeWidth={2}
            fill="url(#occFill)"
            connectNulls
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
            animationDuration={700}
          />
          {liveTs != null && (
            <ReferenceLine
              x={liveTs}
              stroke={chartColors.live}
              strokeDasharray="3 3"
              label={{ value: 'LIVE', position: 'insideTopRight', fill: chartColors.live, fontSize: 10, fontWeight: 700 }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export const OccupancyChart = memo(OccupancyChartImpl)
