import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { sitesApi } from '@/api'
import { useQuery } from '@/hooks/useQuery'
import { sitePrefStore } from '@/lib/storage'
import { buildRange, type RangeKey } from '@/lib/time'
import { SiteContext, type SiteContextValue } from './useSite'


const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone

export function SiteProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error, refetch } = useQuery('sites', (signal) => sitesApi.list({ signal }), {
    staleTime: 5 * 60_000,
  })
  const sites = useMemo(() => data ?? [], [data])
  const [siteId, setSiteId] = useState<string | null>(() => sitePrefStore.get())
  const [rangeKey, setRangeKey] = useState<RangeKey>('today')
  const [now, setNow] = useState(() => Date.now())

  const site = useMemo(() => sites.find((s) => s.siteId === siteId) ?? sites[0] ?? null, [sites, siteId])

  const selectSite = useCallback((id: string) => {
    sitePrefStore.set(id)
    setSiteId(id)
    setNow(Date.now())
  }, [])

  const changeRange = useCallback((k: RangeKey) => {
    setRangeKey(k)
    setNow(Date.now())
  }, [])

  const timezone = site?.timezone || browserTz
  // Round "now" to the minute so cache keys stay stable between renders.
  const range = useMemo(() => buildRange(rangeKey, timezone, Math.floor(now / 60_000) * 60_000), [rangeKey, timezone, now])

  const value = useMemo<SiteContextValue>(
    () => ({
      sites,
      site,
      sitesLoading: isLoading,
      sitesError: error,
      retrySites: refetch,
      selectSite,
      timezone,
      rangeKey,
      setRangeKey: changeRange,
      range,
      refreshRange: () => setNow(Date.now()),
    }),
    [sites, site, isLoading, error, refetch, selectSite, timezone, rangeKey, changeRange, range],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

