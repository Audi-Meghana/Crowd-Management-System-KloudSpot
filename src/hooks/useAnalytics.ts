import { analyticsApi } from '@/api'
import { useSite } from '@/context/useSite'
import { useQuery } from './useQuery'

/** Composes the dashboard queries for the current site + time range. */
export function useDashboardData() {
  const { site, range } = useSite()
  const siteId = site?.siteId ?? ''
  const enabled = !!siteId
  const cur = { siteId, fromUtc: range.fromUtc, toUtc: range.toUtc }
  const prev = { siteId, ...range.previous }
  const k = (name: string, q: { fromUtc: number; toUtc: number }) => `${name}:${siteId}:${q.fromUtc}:${q.toUtc}`

  return {
    footfall: useQuery(k('footfall', cur), (signal) => analyticsApi.footfall(cur, { signal }), { enabled }),
    footfallPrev: useQuery(k('footfall', prev), (signal) => analyticsApi.footfall(prev, { signal }), { enabled, staleTime: 10 * 60_000 }),
    dwell: useQuery(k('dwell', cur), (signal) => analyticsApi.dwell(cur, { signal }), { enabled }),
    dwellPrev: useQuery(k('dwell', prev), (signal) => analyticsApi.dwell(prev, { signal }), { enabled, staleTime: 10 * 60_000 }),
    occupancy: useQuery(k('occupancy', cur), (signal) => analyticsApi.occupancy(cur, { signal }), { enabled }),
    occupancyPrev: useQuery(k('occupancy', prev), (signal) => analyticsApi.occupancy(prev, { signal }), { enabled, staleTime: 10 * 60_000 }),
    demographics: useQuery(k('demographics', cur), (signal) => analyticsApi.demographics(cur, { signal }), { enabled }),
  }
}
