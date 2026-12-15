import { memo } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DAY, formatDayHour, formatHour } from '@/lib/time'
import type { DemographicsPoint } from '@/types/api'
import { ChartTooltip } from './ChartTooltip'
import { axisProps, chartColors } from './theme'
import s from './charts.module.css'

function DemographicsChartImpl({ data, timezone }: { data: DemographicsPoint[]; timezone: string }) {
  const span = data.length > 1 ? data[data.length - 1].ts - data[0].ts : 0
  const fmtTick = (ts: number) => (span > DAY * 1.5 ? formatDayHour(ts, timezone) : formatHour(ts, timezone))

  return (
    <div className={s.wrap} role="img" aria-label="Male and female visitors over time">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 16, right: 16, bottom: 4, left: 4 }}>
          <defs>
            {(['male', 'female'] as const).map((k) => (
              <linearGradient key={k} id={`demo-${k}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColors[k]} stopOpacity={0.18} />
                <stop offset="100%" stopColor={chartColors[k]} stopOpacity={0.01} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="ts" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={fmtTick} minTickGap={36} {...axisProps} />
          <YAxis allowDecimals={false} width={56} {...axisProps} axisLine={false} label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 0, dx: -2, fill: chartColors.axis, fontSize: 12 }} />
          <Tooltip
            content={(p) => <ChartTooltip {...p} formatLabel={(ts) => formatDayHour(ts, timezone)} />}
            cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
          />
          <Area dataKey="male" name="Male" type="monotone" stroke={chartColors.male} strokeWidth={2} fill="url(#demo-male)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} animationDuration={700} />
          <Area dataKey="female" name="Female" type="monotone" stroke={chartColors.female} strokeWidth={2} fill="url(#demo-female)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} animationDuration={700} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export const DemographicsChart = memo(DemographicsChartImpl)
