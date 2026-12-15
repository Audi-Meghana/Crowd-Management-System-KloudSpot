import { ApiError } from '@/lib/http'
import { AlertIcon, RefreshIcon } from '@/components/icons'
import { Button } from './Button'
import s from './ui.module.css'

export function ErrorState({ error, onRetry, compact }: { error: unknown; onRetry?: () => void; compact?: boolean }) {
  const msg = error instanceof ApiError || error instanceof Error ? error.message : 'Something went wrong.'
  return (
    <div className={s.state} role="alert">
      {!compact && (
        <span className={s.stateIcon}>
          <AlertIcon size={20} />
        </span>
      )}
      <p className={s.stateTitle}>Couldn't load data</p>
      <p className={s.stateMsg}>{msg}</p>
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry} icon={<RefreshIcon size={14} />}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title, message, icon }: { title: string; message?: string; icon?: React.ReactNode }) {
  return (
    <div className={s.state}>
      {icon && <span className={`${s.stateIcon} ${s.stateIconMuted}`}>{icon}</span>}
      <p className={s.stateTitle}>{title}</p>
      {message && <p className={s.stateMsg}>{message}</p>}
    </div>
  )
}
