import s from './ui.module.css'

export function SeverityBadge({ level }: { level: string }) {
  const key = ['high', 'medium', 'low'].includes(level?.toLowerCase()) ? level.toLowerCase() : 'neutral'
  return <span className={`${s.badge} ${s[key]}`}>{level || 'n/a'}</span>
}
