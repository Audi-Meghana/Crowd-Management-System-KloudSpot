import type { ReactNode } from 'react'
import { TrendDownIcon, TrendUpIcon } from '@/components/icons'
import { Card } from './Card'
import { Skeleton } from './Skeleton'
import s from '@/pages/pages.module.css'

interface Props {
  label: string
  value: ReactNode
  loading?: boolean
  error?: unknown
  onRetry?: () => void
  change?: number | null
  compareLabel: string
  live?: boolean
}

export function KpiCard({ label, value, loading, error, onRetry, change, compareLabel, live }: Props) {
  return (
    <Card className={s.kpi}>
      <span className={s.kpiLabel}>
        {label}
        {live && <span className={s.liveTag}>LIVE</span>}
      </span>
      {loading ? (
        <>
          <Skeleton width="55%" height={32} />
          <Skeleton width="70%" height={14} style={{ marginTop: 'auto' }} />
        </>
      ) : error ? (
        <div className={s.kpiError} role="alert">
          <span>Unavailable</span>
          {onRetry && (
            <button className={s.linkBtn} onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      ) : (
        <>
          <span className={s.kpiValue}>{value}</span>
          <Delta change={change} compareLabel={compareLabel} />
        </>
      )}
    </Card>
  )
}

function Delta({ change, compareLabel }: { change?: number | null; compareLabel: string }) {
  if (change == null) return <span className={s.delta}>No comparison data</span>
  if (Math.abs(change) < 0.05) return <span className={s.delta}>Same as {compareLabel.replace(/^than /, '')}</span>
  const up = change > 0
  const pct = Math.abs(change) < 10 ? Math.abs(change).toFixed(1) : Math.round(Math.abs(change))
  return (
    <span className={s.delta}>
      <span className={up ? s.up : s.down} style={{ display: 'inline-flex' }}>
        {up ? <TrendUpIcon size={16} /> : <TrendDownIcon size={16} />}
      </span>
      {pct}% {up ? 'More' : 'Less'} {compareLabel}
    </span>
  )
}
