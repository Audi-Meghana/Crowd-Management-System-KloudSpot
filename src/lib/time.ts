export const HOUR = 3_600_000
export const DAY = 24 * HOUR

const fmtCache = new Map<string, Intl.DateTimeFormat>()
function fmt(tz: string, opts: Intl.DateTimeFormatOptions) {
  const key = tz + JSON.stringify(opts)
  let f = fmtCache.get(key)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, ...opts })
    fmtCache.set(key, f)
  }
  return f
}

/** Offset (ms) of `tz` from UTC at instant `ts`. */
export function tzOffset(tz: string, ts: number): number {
  const parts = fmt(tz, {
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(ts))
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  return asUtc - Math.floor(ts / 1000) * 1000
}

/** Midnight of the calendar day containing `ts`, in the site's timezone. */
export function startOfDay(tz: string, ts: number): number {
  const off = tzOffset(tz, ts)
  const guess = Math.floor((ts + off) / DAY) * DAY - off
  // Re-correct once in case a DST shift happened between midnight and ts.
  const off2 = tzOffset(tz, guess)
  return Math.floor((ts + off2) / DAY) * DAY - off2
}

export type RangeKey = 'today' | 'yesterday' | 'last7'

export interface TimeRange {
  key: RangeKey
  fromUtc: number
  toUtc: number
  /** Same-length window one period earlier, for comparison indicators. */
  previous: { fromUtc: number; toUtc: number }
  label: string
  compareLabel: string
}

export const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last7', label: 'Last 7 days' },
]

export function buildRange(key: RangeKey, tz: string, now = Date.now()): TimeRange {
  const today = startOfDay(tz, now)
  switch (key) {
    case 'yesterday': {
      const from = startOfDay(tz, today - HOUR)
      const dayBefore = startOfDay(tz, from - HOUR)
      return {
        key,
        fromUtc: from,
        toUtc: today,
        previous: { fromUtc: dayBefore, toUtc: from },
        label: 'Yesterday',
        compareLabel: 'than the day before',
      }
    }
    case 'last7': {
      const from = today - 6 * DAY
      return {
        key,
        fromUtc: from,
        toUtc: now,
        previous: { fromUtc: from - 7 * DAY, toUtc: now - 7 * DAY },
        label: 'Last 7 days',
        compareLabel: 'than previous 7 days',
      }
    }
    default: {
      const elapsed = now - today
      const yStart = startOfDay(tz, today - HOUR)
      return {
        key: 'today',
        fromUtc: today,
        toUtc: now,
        // Yesterday up to the same time of day: a fair like-for-like comparison.
        previous: { fromUtc: yStart, toUtc: yStart + elapsed },
        label: 'Today',
        compareLabel: 'than yesterday',
      }
    }
  }
}

export const formatTime = (ts: number, tz: string) =>
  fmt(tz, { hour: '2-digit', minute: '2-digit', hour12: true }).format(ts)

export const formatHour = (ts: number, tz: string) =>
  fmt(tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ts)

export const formatDayHour = (ts: number, tz: string) =>
  fmt(tz, { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ts)

export const formatDate = (ts: number, tz: string) =>
  fmt(tz, { month: 'long', day: '2-digit', year: 'numeric' }).format(ts)

export const formatDateTime = (ts: number, tz: string) =>
  fmt(tz, { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }).format(ts)

/** 8.5 → "08min 30sec" (matches the design's dwell KPI). */
export function formatDwell(minutes: number | null | undefined): string {
  if (minutes == null || !Number.isFinite(minutes)) return '--'
  const totalSec = Math.round(minutes * 60)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}h ${pad(m)}min` : `${pad(m)}min ${pad(s)}sec`
}

/** 20 → "00:20" (hh:mm, as in the entries table). */
export function formatDuration(minutes: number | null | undefined): string {
  if (minutes == null || !Number.isFinite(minutes)) return '--'
  const total = Math.max(0, Math.round(minutes))
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

const intFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const decFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** Integers stay integers; small fractional averages keep one decimal. */
export const formatNumber = (n: number) => (Math.abs(n) < 100 && !Number.isInteger(n) ? decFmt : intFmt).format(n)

/** % change from previous → current, or null if not computable. */
export function percentChange(current: number | null | undefined, previous: number | null | undefined) {
  if (current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous)) return null
  if (previous === 0) return current === 0 ? 0 : null
  return ((current - previous) / previous) * 100
}
