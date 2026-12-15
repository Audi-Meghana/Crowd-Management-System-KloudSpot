import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ChevronDown } from '@/components/icons'
import s from './ui.module.css'

export interface SelectOption<V extends string> {
  value: V
  label: string
  hint?: string
}

interface SelectProps<V extends string> {
  value: V | undefined
  options: SelectOption<V>[]
  onChange: (v: V) => void
  icon?: ReactNode
  placeholder?: string
  ariaLabel: string
  align?: 'left' | 'right'
  disabled?: boolean
}

/** Accessible listbox dropdown with keyboard support (↑ ↓ Enter Esc). */
export function Select<V extends string>({ value, options, onChange, icon, placeholder = 'Select', ariaLabel, align = 'left', disabled }: SelectProps<V>) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  const openMenu = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }

  const choose = (i: number) => {
    const o = options[i]
    if (o) onChange(o.value)
    setOpen(false)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      openMenu()
      return
    }
    if (!open) return
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(options.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(active)
    }
  }

  return (
    <div className={s.selectWrap} ref={ref} onKeyDown={onKey}>
      <button
        type="button"
        className={`${s.selectBtn} ${open ? s.selectBtnOpen : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        disabled={disabled}
      >
        {icon}
        <span className={s.selectLabel}>{current?.label ?? placeholder}</span>
        <ChevronDown size={16} className={s.chev} />
      </button>
      {open && (
        <ul className={`${s.menu} ${align === 'right' ? s.menuRight : ''}`} role="listbox" id={listId} aria-label={ariaLabel}>
          {options.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                className={`${s.option} ${i === active ? s.optionActive : ''} ${o.value === value ? s.optionSelected : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(i)}
                tabIndex={-1}
              >
                {o.label}
                {o.hint && <span className={s.optionHint}>{o.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
