import { formatNumber } from '@/lib/time'
import s from './charts.module.css'

interface Item {
  name?: unknown
  value?: unknown
  color?: string
  dataKey?: unknown
}

interface Props {
  active?: boolean
  payload?: readonly Item[]
  label?: number | string
  formatLabel: (ts: number) => string
}

export function ChartTooltip({ active, payload, label, formatLabel }: Props) {
  if (!active || !payload?.length) return null
  return (
    <div className={s.tooltip}>
      <div className={s.tooltipTitle}>{formatLabel(Number(label))}</div>
      {payload
        .filter((p) => p.value != null)
        .map((p) => (
          <div key={String(p.dataKey)} className={s.tooltipRow}>
            <span className={s.swatch} style={{ background: p.color }} />
            {String(p.name ?? "")}
            <b>{formatNumber(Number(p.value))}</b>
          </div>
        ))}
    </div>
  )
}
