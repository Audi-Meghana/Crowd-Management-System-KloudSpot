import type { ReactNode } from 'react'
import s from './ui.module.css'

interface CardProps {
  title?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  hover?: boolean
}

export function Card({ title, actions, children, className = '', hover = true }: CardProps) {
  return (
    <section className={`${s.card} ${hover ? s.cardHover : ''} ${className}`}>
      {(title || actions) && (
        <header className={s.cardHeader}>
          {title && <h3 className={s.cardTitle}>{title}</h3>}
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}
