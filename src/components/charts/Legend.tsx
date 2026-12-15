import s from './charts.module.css'

export function ChartLegend({ items }: { items: { label: string; color?: string; dashed?: boolean }[] }) {
  return (
    <div className={s.legend}>
      {items.map((i) => (
        <span key={i.label} className={s.legendItem}>
          {i.dashed ? <span className={s.swatchDash} /> : <span className={s.swatch} style={{ background: i.color }} />}
          {i.label}
        </span>
      ))}
    </div>
  )
}
