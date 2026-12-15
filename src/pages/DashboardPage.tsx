import { useEffect, useMemo } from 'react'
import { ChartLegend } from '@/components/charts/Legend'
import { DemographicsChart } from '@/components/charts/DemographicsChart'
import { DemographicsDonut } from '@/components/charts/DemographicsDonut'
import { OccupancyChart } from '@/components/charts/OccupancyChart'
import { chartColors } from '@/components/charts/theme'
import { CalendarIcon, RefreshIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { KpiCard } from '@/components/ui/KpiCard'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/StateMessage'
import { useSite } from '@/context/useSite'
import { useDashboardData } from '@/hooks/useAnalytics'
import { useCountUp } from '@/hooks/useCountUp'
import { useLiveOccupancy } from '@/hooks/useLive'
import type { QueryState } from '@/hooks/useQuery'
import { formatDwell, formatNumber, percentChange, RANGE_OPTIONS } from '@/lib/time'
import s from './pages.module.css'

function AnimatedNumber({ value }: { value: number }) {
  const v = useCountUp(value)
  // Integers animate as integers; fractional values settle on their decimal.
  return <>{formatNumber(Number.isInteger(value) ? Math.round(v) : Math.round(v * 10) / 10)}</>
}

export default function DashboardPage() {
  const { site, timezone, range, rangeKey, setRangeKey, refreshRange, sitesLoading, sitesError, retrySites } = useSite()
  const q = useDashboardData()
  const live = useLiveOccupancy(site?.siteId)
  const isToday = rangeKey === 'today'

  useEffect(() => {
    document.title = 'Overview · Crowd Management System'
  }, [])

  // ---- Live occupancy: socket first, latest API bucket as fallback ----
  const occ = q.occupancy.data
  const lastBucket = occ?.[occ.length - 1]
  const liveValue = live?.siteOccupancy ?? (isToday ? lastBucket?.value : undefined)

  const compareOffset = range.fromUtc - range.previous.fromUtc
  const prevAtSameTime = useMemo(() => {
    const prev = q.occupancyPrev.data
    if (!prev?.length) return undefined
    const target = (live?.ts ?? range.toUtc) - compareOffset
    return prev.reduce((best, p) => (Math.abs(p.ts - target) < Math.abs(best.ts - target) ? p : best)).value
  }, [q.occupancyPrev.data, compareOffset, live?.ts, range.toUtc])

  const footfall = q.footfall.data?.footfall
  const dwell = q.dwell.data?.avgDwellMinutes

  const demoTotals = useMemo(() => {
    const d = q.demographics.data
    if (!d?.length) return null
    return d.reduce((acc, p) => ({ male: acc.male + p.male, female: acc.female + p.female }), { male: 0, female: 0 })
  }, [q.demographics.data])

  const refreshAll = () => {
    refreshRange()
    Object.values(q).forEach((x) => x.refetch())
  }
  const anyFetching = Object.values(q).some((x) => x.isFetching)

  if (sitesError) return <ErrorState error={sitesError} onRetry={retrySites} />
  if (!sitesLoading && !site) return <EmptyState title="No sites available" message="Your account has no sites assigned yet." />

  return (
    <>
      <div className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Overview</h1>
          {site && (
            <p className={s.pageSub}>
              {site.name} · {site.city}, {site.country} · times shown in {timezone}
            </p>
          )}
        </div>
        <div className={s.headActions}>
          <Button variant="ghost" size="sm" onClick={refreshAll} loading={anyFetching} icon={<RefreshIcon size={14} />} aria-label="Refresh data">
            <span className="sr-only">Refresh</span>
          </Button>
          <Select ariaLabel="Time range" value={rangeKey} onChange={setRangeKey} icon={<CalendarIcon size={16} />} options={RANGE_OPTIONS.map((o) => ({ value: o.key, label: o.label }))} align="right" />
        </div>
      </div>

      <section className={s.section} aria-labelledby="occ-title">
        <h2 id="occ-title" className={s.sectionTitle}>
          Occupancy
        </h2>
        <div className={s.kpiGrid}>
          <KpiCard
            label="Live Occupancy"
            live={!!live}
            loading={liveValue == null && (q.occupancy.isLoading || !live) && !q.occupancy.error}
            error={liveValue == null ? q.occupancy.error : undefined}
            onRetry={q.occupancy.refetch}
            value={liveValue != null ? <AnimatedNumber value={liveValue} /> : '--'}
            change={isToday ? percentChange(liveValue, prevAtSameTime) : null}
            compareLabel="than yesterday"
          />
          <KpiCard
            label={`${range.label === 'Today' ? "Today's" : range.label} Footfall`}
            loading={q.footfall.isLoading}
            error={q.footfall.error}
            onRetry={q.footfall.refetch}
            value={footfall != null ? <AnimatedNumber value={footfall} /> : '--'}
            change={percentChange(footfall, q.footfallPrev.data?.footfall)}
            compareLabel={range.compareLabel}
          />
          <KpiCard
            label="Avg Dwell Time"
            loading={q.dwell.isLoading}
            error={q.dwell.error}
            onRetry={q.dwell.refetch}
            value={formatDwell(dwell)}
            change={percentChange(dwell, q.dwellPrev.data?.avgDwellMinutes)}
            compareLabel={range.compareLabel}
          />
        </div>

        <Card
          title="Overall Occupancy"
          actions={
            <ChartLegend
              items={[
                { label: 'Occupancy', color: chartColors.occupancy },
                ...(q.occupancyPrev.data?.length ? [{ label: isToday ? 'Yesterday' : 'Previous period', dashed: true }] : []),
              ]}
            />
          }
        >
          <ChartBody query={q.occupancy} empty="No occupancy recorded for this period.">
            {(data) => (
              <OccupancyChart
                data={data}
                compare={q.occupancyPrev.data}
                compareOffset={compareOffset}
                timezone={timezone}
                live={live ? { ts: live.ts, value: live.siteOccupancy } : null}
                showLive={isToday}
              />
            )}
          </ChartBody>
        </Card>
      </section>

      <section className={s.section} aria-labelledby="demo-title">
        <h2 id="demo-title" className={s.sectionTitle}>
          Demographics
        </h2>
        <div className={s.demoGrid}>
          <Card title="Chart of Demographics">
            <div className={s.donutBody}>
              {q.demographics.isLoading ? (
                <div style={{ display: 'grid', placeItems: 'center', gap: 16, height: '100%' }}>
                  <Skeleton width={180} height={180} radius={999} />
                  <Skeleton width={140} height={14} />
                </div>
              ) : q.demographics.error ? (
                <ErrorState error={q.demographics.error} onRetry={q.demographics.refetch} compact />
              ) : demoTotals ? (
                <DemographicsDonut male={demoTotals.male} female={demoTotals.female} />
              ) : (
                <EmptyState title="No data" message="No demographic data for this period." />
              )}
            </div>
          </Card>
          <Card
            title="Demographics Analysis"
            actions={
              <ChartLegend
                items={[
                  { label: 'Male', color: chartColors.male },
                  { label: 'Female', color: chartColors.female },
                ]}
              />
            }
          >
            <ChartBody query={q.demographics} empty="No demographic data for this period.">
              {(data) => <DemographicsChart data={data} timezone={timezone} />}
            </ChartBody>
          </Card>
        </div>
      </section>
    </>
  )
}

function ChartBody<T extends unknown[]>({ query, empty, children }: { query: QueryState<T>; empty: string; children: (d: T) => React.ReactNode }) {
  return (
    <div className={s.chartBody}>
      {query.isLoading ? (
        <Skeleton height="100%" radius={10} />
      ) : query.error && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data && query.data.length > 0 ? (
        children(query.data)
      ) : (
        <EmptyState title="No data" message={empty} />
      )}
    </div>
  )
}
