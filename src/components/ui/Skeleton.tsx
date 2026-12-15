import type { CSSProperties } from 'react'
import s from './ui.module.css'

export function Skeleton({ width = '100%', height = 16, radius, style }: { width?: number | string; height?: number | string; radius?: number; style?: CSSProperties }) {
  return <span className={s.skeleton} style={{ display: 'block', width, height, borderRadius: radius, ...style }} aria-hidden />
}
