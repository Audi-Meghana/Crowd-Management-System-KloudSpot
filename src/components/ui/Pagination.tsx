import { ChevronLeft, ChevronRight } from '@/components/icons'
import { pageItems } from '@/lib/pagination'
import s from './ui.module.css'


interface Props {
  page: number
  totalPages: number
  onChange: (p: number) => void
  disabled?: boolean
}

export function Pagination({ page, totalPages, onChange, disabled }: Props) {
  if (totalPages <= 1) return null
  return (
    <nav className={s.pagination} aria-label="Pagination">
      <button className={s.pageBtn} onClick={() => onChange(page - 1)} disabled={disabled || page <= 1} aria-label="Previous page">
        <ChevronLeft size={16} />
      </button>
      {pageItems(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className={s.ellipsis} aria-hidden>
            …
          </span>
        ) : (
          <button
            key={p}
            className={`${s.pageBtn} ${p === page ? s.pageActive : ''}`}
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            disabled={disabled}
          >
            {p}
          </button>
        ),
      )}
      <button className={s.pageBtn} onClick={() => onChange(page + 1)} disabled={disabled || page >= totalPages} aria-label="Next page">
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
