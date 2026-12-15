import { Suspense, useCallback, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'
import { useSite } from '@/context/useSite'
import { useAlerts, useLastSeenAlertTs } from '@/hooks/useLive'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { liveStore } from '@/lib/liveStore'
import { AlertsDrawer } from './AlertsDrawer'
import { PageFallback } from './PageFallback'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import s from './layout.module.css'

export function AppLayout() {
  const { logout } = useAuth()
  const { site, timezone } = useSite()
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useMediaQuery('(max-width: 960px)')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [seenBefore, setSeenBefore] = useState(0)

  const alerts = useAlerts()
  const lastSeen = useLastSeenAlertTs()
  const unread = useMemo(
    () => alerts.filter((a) => a.siteId === site?.siteId && a.ts > lastSeen).length,
    [alerts, site?.siteId, lastSeen],
  )

  const openAlerts = () => {
    setSeenBefore(lastSeen)
    setAlertsOpen(true)
    liveStore.markAlertsSeen()
  }

  const closeAlerts = useCallback(() => {
    setAlertsOpen(false)
    liveStore.markAlertsSeen()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className={`${s.shell} ${collapsed && !isMobile ? s.collapsed : ''} ${mobileOpen ? s.mobileOpen : ''}`}>
      <Sidebar
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onNavigate={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />
      <div className={s.scrim} onClick={() => setMobileOpen(false)} aria-hidden />
      <div className={s.main}>
        <Topbar unread={unread} onOpenAlerts={openAlerts} onOpenMobileNav={() => setMobileOpen(true)} />
        <main className={s.content} id="main">
          <Suspense fallback={<PageFallback />}>
            {/* keyed wrapper replays the enter animation on route change */}
            <div key={location.pathname} className="page-enter">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>
      {alertsOpen && (
        <AlertsDrawer siteId={site?.siteId} siteName={site?.name} timezone={timezone} seenBefore={seenBefore} onClose={closeAlerts} />
      )}
    </div>
  )
}
