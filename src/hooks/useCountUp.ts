import { useEffect, useRef, useState } from 'react'

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Smoothly animates a number toward `target` (eased, ~600ms). */
export function useCountUp(target: number | null | undefined, duration = 600) {
  const [value, setValue] = useState(target ?? 0)
  const from = useRef(target ?? 0)

  useEffect(() => {
    if (target == null) return
    if (reduceMotion()) {
      from.current = target
      return
    }
    const start = performance.now()
    const begin = from.current
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      const v = begin + (target - begin) * eased
      setValue(v)
      from.current = v
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return reduceMotion() && target != null ? target : value
}
