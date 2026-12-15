import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowInIcon, ArrowOutIcon, BellIcon, CloseIcon, PinIcon } from '@/components/icons'
import { SeverityBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/StateMessage'
import { useAlerts } from '@/hooks/useLive'
import { formatDate, formatHour } from '@/lib/time'
import type { Severity } from '@/types/api'
import s from './layout.module.css'

type Filter = 'all' | Severity

interface Props {
  siteId?: string
  siteName?: string
  timezone: string
  seenBefore: number
  onClose: () => void
}

export function AlertsDrawer({ siteId, siteName, timezone, seenBefore, onClose }: Props) {
  const alerts = useAlerts()
  const [filter, setFilter] = useState<Filter>('all')
  const [allSites, setAllSites] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const visible = useMemo(
    () => alerts.filter((a) => (allSites || a.siteId === siteId) && (filter === 'all' || a.severity === filter)).slice(0, 100),
    [alerts, allSites, siteId, filter],
  )

  const chips: Filter[] = ['all', 'high', 'medium', 'low']

  return (
    <>
      <div className={s.drawerScrim} onClick={onClose} aria-hidden />
      <aside className={s.drawer} role="dialog" aria-modal="true" aria-labelledby="alerts-title">
        <header className={s.drawerHead}>
          <div>
            <h2 id="alerts-title" className={s.drawerTitle}>
              Alerts
            </h2>
            <p className={s.drawerSub}>Live entry &amp; exit activity · {allSites ? 'All sites' : siteName}</p>
          </div>
          <button ref={closeRef} className={`${s.iconBtn} ${s.drawerClose}`} onClick={onClose} aria-label="Close alerts">
            <CloseIcon size={18} />
          </button>
        </header>
        <div className={s.filters} role="toolbar" aria-label="Filter alerts">
          {chips.map((c) => (
            <button key={c} className={`${s.chip} ${filter === c ? s.chipOn : ''}`} onClick={() => setFilter(c)} aria-pressed={filter === c}>
              {c === 'all' ? 'All' : c[0].toUpperCase() + c.slice(1)}
            </button>
          ))}
          <button className={`${s.chip} ${allSites ? s.chipOn : ''}`} onClick={() => setAllSites((v) => !v)} aria-pressed={allSites} style={{ marginLeft: 'auto' }}>
            All sites
          </button>
        </div>
        {visible.length === 0 ? (
          <EmptyState icon={<BellIcon size={20} />} title="No alerts yet" message="New entry and exit events will appear here in real time." />
        ) : (
          <ul className={s.alertList} aria-live="polite">
            {visible.map((a) => (
              <li key={a.eventId} className={`${s.alertItem} ${a.ts > seenBefore ? s.alertNew : ''}`}>
                <span className={s.alertTime}>
                  {formatDate(a.ts, timezone)}
                  <b className="tabular">{formatHour(a.ts, timezone)}</b>
                </span>
                <span />
                <span className={s.alertName}>
                  {a.direction === 'exit' ? <ArrowOutIcon size={16} className={s.dirOut} /> : <ArrowInIcon size={16} className={s.dirIn} />}
                  {a.personName} {a.direction === 'exit' ? 'Exited' : 'Entered'}
                </span>
                <span className={s.alertMeta}>
                  <PinIcon size={14} />
                  <span>{allSites ? `${a.siteName} · ${a.zoneName}` : a.zoneName}</span>
                </span>
                <SeverityBadge level={a.severity} />
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  )
}
