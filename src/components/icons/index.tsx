import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

const base = ({ size = 20, ...rest }: P) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...rest,
})

export const HomeIcon = (p: P) => (
  <svg {...base(p)}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M10 20v-6h4v6" /></svg>
)
export const EntriesIcon = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="m3.5 3.5 17 17" /><path d="M14 3.5v6h6.5" /></svg>
)
export const LogoutIcon = (p: P) => (
  <svg {...base(p)}><path d="M12 3v8" /><path d="M7.5 6.2a7.5 7.5 0 1 0 9 0" /></svg>
)
export const MenuIcon = (p: P) => (
  <svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
)
export const BellIcon = (p: P) => (
  <svg {...base(p)}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
)
export const PinIcon = (p: P) => (
  <svg {...base(p)}><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
)
export const ChevronDown = (p: P) => (
  <svg {...base(p)}><path d="m6 9 6 6 6-6" /></svg>
)
export const ChevronLeft = (p: P) => (
  <svg {...base(p)}><path d="m15 6-6 6 6 6" /></svg>
)
export const ChevronRight = (p: P) => (
  <svg {...base(p)}><path d="m9 6 6 6-6 6" /></svg>
)
export const CalendarIcon = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
)
export const CloseIcon = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const EyeIcon = (p: P) => (
  <svg {...base(p)}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
)
export const EyeOffIcon = (p: P) => (
  <svg {...base(p)}><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
)
export const TrendUpIcon = (p: P) => (
  <svg {...base(p)}><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg>
)
export const TrendDownIcon = (p: P) => (
  <svg {...base(p)}><path d="m3 7 6 6 4-4 8 8" /><path d="M15 17h6v-6" /></svg>
)
export const RefreshIcon = (p: P) => (
  <svg {...base(p)}><path d="M20 11a8 8 0 0 0-14.7-4.3L3 9" /><path d="M3 4v5h5" /><path d="M4 13a8 8 0 0 0 14.7 4.3L21 15" /><path d="M21 20v-5h-5" /></svg>
)
export const AlertIcon = (p: P) => (
  <svg {...base(p)}><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></svg>
)
export const ArrowInIcon = (p: P) => (
  <svg {...base(p)}><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" /></svg>
)
export const ArrowOutIcon = (p: P) => (
  <svg {...base(p)}><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /><path d="M10 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" /></svg>
)
export const MaleIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><circle cx="12" cy="4.5" r="2.5" /><path d="M9 8h6a1.5 1.5 0 0 1 1.5 1.5V15h-2v7h-5v-7h-2V9.5A1.5 1.5 0 0 1 9 8z" /></svg>
)
export const FemaleIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><circle cx="12" cy="4.5" r="2.5" /><path d="M9.5 8h5l3 8h-3v6h-5v-6h-3z" /></svg>
)

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: light ? '#fff' : 'var(--c-primary-700)' }}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="currentColor" opacity="0.95" />
        <path
          d="M16 8.5a6 6 0 0 0-6 6c0 4.4 6 9.5 6 9.5s6-5.1 6-9.5a6 6 0 0 0-6-6zm0 8.4a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8z"
          fill={light ? '#0d4d4a' : '#fff'}
        />
      </svg>
      <span style={{ fontWeight: 600, fontSize: 18, letterSpacing: '-0.01em' }}>kloudspot</span>
    </span>
  )
}
