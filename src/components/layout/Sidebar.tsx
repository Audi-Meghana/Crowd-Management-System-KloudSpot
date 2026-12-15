import { NavLink } from 'react-router-dom'
import { EntriesIcon, HomeIcon, Logo, LogoutIcon, MenuIcon } from '@/components/icons'
import s from './layout.module.css'

const NAV = [
  { to: '/', label: 'Overview', icon: HomeIcon, end: true },
  { to: '/entries', label: 'Crowd Entries', icon: EntriesIcon, end: false },
]

interface Props {
  onToggleCollapse: () => void
  onNavigate: () => void
  onLogout: () => void
}

export function Sidebar({ onToggleCollapse, onNavigate, onLogout }: Props) {
  return (
    <aside className={s.sidebar} aria-label="Primary">
      <div className={s.brand}>
        <span className={s.brandLogo}>
          <Logo />
        </span>
        <button className={`${s.iconBtn} ${s.desktopToggle}`} onClick={onToggleCollapse} aria-label="Toggle sidebar">
          <MenuIcon size={18} />
        </button>
      </div>
      <nav className={s.nav}>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={label}
            className={({ isActive }) => `${s.navLink} ${isActive ? s.navActive : ''}`}
          >
            <Icon size={20} />
            <span className={s.navLabel}>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className={s.sidebarFooter}>
        <button className={s.navLink} onClick={onLogout} title="Logout" style={{ width: '100%' }}>
          <LogoutIcon size={20} />
          <span className={s.navLabel}>Logout</span>
        </button>
      </div>
    </aside>
  )
}
