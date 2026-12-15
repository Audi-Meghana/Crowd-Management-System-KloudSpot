import { createContext, useContext } from 'react'
import type { RangeKey, TimeRange } from '@/lib/time'
import type { Site } from '@/types/api'

export interface SiteContextValue {
  sites: Site[]
  site: Site | null
  sitesLoading: boolean
  sitesError: unknown
  retrySites: () => void
  selectSite: (siteId: string) => void
  timezone: string
  rangeKey: RangeKey
  setRangeKey: (k: RangeKey) => void
  range: TimeRange
  /** Re-computes "now" for ranges that end at the current time. */
  refreshRange: () => void
}

export const SiteContext = createContext<SiteContextValue | null>(null)

export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>')
  return ctx
}
