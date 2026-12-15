import { BellIcon, MenuIcon, PinIcon } from '@/components/icons'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAuth } from '@/context/useAuth'
import { useSite } from '@/context/useSite'
import { useConnectionStatus } from '@/hooks/useLive'
import s from './layout.module.css'

const STATUS_LABEL = { connected: 'Live', connecting: 'Connecting…', disconnected: 'Offline' } as const

interface Props {
  unread: number
  onOpenAlerts: () => void
  onOpenMobileNav: () => void
}

export function Topbar({ unread, onOpenAlerts, onOpenMobileNav }: Props) {
  const { user } = useAuth()
  const { sites, site, selectSite, sitesLoading } = useSite()
  const status = useConnectionStatus()
  const initials = (user?.name ?? 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <header className={s.topbar}>
      <button className={`${s.iconBtn} ${s.mobileMenu}`} onClick={onOpenMobileNav} aria-label="Open navigation">
        <MenuIcon size={20} />
      </button>
      <span className={s.product}>Crowd Solutions</span>
      <span className={s.divider} aria-hidden />
      {sitesLoading ? (
        <Skeleton width={150} height={36} />
      ) : (
        <Select
          ariaLabel="Select site"
          value={site?.siteId}
          onChange={selectSite}
          icon={<PinIcon size={16} />}
          placeholder="No sites"
          options={sites.map((x) => ({ value: x.siteId, label: x.name, hint: `${x.city}, ${x.country}` }))}
        />
      )}
      <div className={s.topRight}>
        <span className={`${s.status} ${s[status]}`} title={`Real-time feed: ${STATUS_LABEL[status]}`}>
          <span className={s.dot} />
          <span className={s.statusText}>{STATUS_LABEL[status]}</span>
        </span>
        <button className={`${s.iconBtn} ${s.bell}`} onClick={onOpenAlerts} aria-label={`Alerts${unread ? `, ${unread} new` : ''}`}>
          <BellIcon size={20} />
          {unread > 0 && <span className={s.bellBadge}>{unread > 99 ? '99+' : unread}</span>}
        </button>
        <span className={s.avatar} title={user ? `${user.name} (${user.email})` : undefined}>
          {initials}
        </span>
      </div>
    </header>
  )
}
