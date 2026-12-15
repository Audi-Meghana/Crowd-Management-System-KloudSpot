import { useEffect, useMemo, useState } from 'react'
import { CalendarIcon, EntriesIcon } from '@/components/icons'
import { Card } from '@/components/ui/Card'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/StateMessage'
import { analyticsApi } from '@/api'
import { useSite } from '@/context/useSite'
import { useQuery } from '@/hooks/useQuery'
import { formatDuration, formatNumber, formatTime, RANGE_OPTIONS } from '@/lib/time'
import type { EntryExitRecord } from '@/types/api'
import s from './pages.module.css'

const PAGE_SIZES = ['10', '25', '50'] as const
const AVATAR_COLORS = ['#2f8c84', '#4e7fa8', '#8a6bb0', '#b0784e', '#5c8f4e', '#a85470']

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

const colorFor = (id: string) => AVATAR_COLORS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]

const genderLabel = (g?: string | null) => {
  if (!g) return '--'
  const v = g.toLowerCase()
  return v.startsWith('m') ? 'Male' : v.startsWith('f') ? 'Female' : g
}

export default function EntriesPage() {
  const { site, timezone, range, rangeKey, setRangeKey, sitesError, retrySites } = useSite()
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>('10')
  const siteId = site?.siteId ?? ''

  // Page resets to 1 whenever site, range or page size change (derived, no effect).
  const filterKey = `${siteId}|${rangeKey}|${pageSize}`
  const [pageState, setPageState] = useState({ filterKey, page: 1 })
  const page = pageState.filterKey === filterKey ? pageState.page : 1
  const setPage = (p: number) => setPageState({ filterKey, page: p })

  useEffect(() => {
    document.title = 'Crowd Entries · Crowd Management System'
  }, [])

  const req = { siteId, fromUtc: range.fromUtc, toUtc: range.toUtc, pageNumber: page, pageSize: Number(pageSize) }
  const query = useQuery(
    `entries:${siteId}:${req.fromUtc}:${req.toUtc}:${page}:${pageSize}`,
    (signal) => analyticsApi.entries(req, { signal }),
    { enabled: !!siteId, staleTime: 20_000 },
  )

  // Keep showing the previous page while the next one loads (no layout jump).
  // Only within the same site + range: never show another site's rows.
  const scope = `${siteId}|${rangeKey}`
  const [last, setLast] = useState<{ scope: string; data: typeof query.data }>({ scope, data: query.data })
  if (query.data && query.data !== last.data) setLast({ scope, data: query.data })
  const data = query.data ?? (last.scope === scope ? last.data : undefined)
  const totalPages = data?.totalPages ?? 1

  const rangeLabel = useMemo(() => {
    if (!data?.totalRecords) return ''
    const start = (page - 1) * Number(pageSize) + 1
    return `${formatNumber(start)}–${formatNumber(Math.min(data.totalRecords, start + data.records.length - 1))} of ${formatNumber(data.totalRecords)}`
  }, [data, page, pageSize])

  if (sitesError) return <ErrorState error={sitesError} onRetry={retrySites} />

  return (
    <>
      <div className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Crowd Entries</h1>
          <p className={s.pageSub}>Visitor entry &amp; exit records{site ? ` · ${site.name}` : ''}</p>
        </div>
        <div className={s.headActions}>
          <Select ariaLabel="Time range" value={rangeKey} onChange={setRangeKey} icon={<CalendarIcon size={16} />} options={RANGE_OPTIONS.map((o) => ({ value: o.key, label: o.label }))} align="right" />
        </div>
      </div>

      <Card className={s.tableCard} hover={false}>
        <div className={s.tableScroll}>
          {query.isFetching && data && <div className={s.fetchingBar} aria-hidden />}
          {!data && query.error ? (
            <ErrorState error={query.error} onRetry={query.refetch} />
          ) : (
            <table className={`${s.table} ${query.isFetching && data ? s.dimmed : ''}`} aria-busy={query.isFetching}>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Sex</th>
                  <th scope="col">Zone</th>
                  <th scope="col">Entry</th>
                  <th scope="col">Exit</th>
                  <th scope="col">Dwell Time</th>
                </tr>
              </thead>
              <tbody>
                {!data
                  ? Array.from({ length: Number(pageSize) }, (_, i) => <SkeletonRow key={i} />)
                  : data.records.map((r, i) => <Row key={`${r.personId}-${r.entryUtc}-${i}`} r={r} tz={timezone} index={i} />)}
              </tbody>
            </table>
          )}
          {data && data.records.length === 0 && (
            <EmptyState icon={<EntriesIcon size={20} />} title="No entries" message="No visitor activity was recorded for this period." />
          )}
        </div>
        {data && data.records.length > 0 && (
          <div className={s.tableFoot}>
            <span className="tabular">{rangeLabel}</span>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} disabled={query.isFetching} />
            <label className={s.pageSize}>
              Rows
              <Select ariaLabel="Rows per page" value={pageSize} onChange={setPageSize} options={PAGE_SIZES.map((v) => ({ value: v, label: v }))} align="right" />
            </label>
          </div>
        )}
        {query.error != null && data != null && (
          <div style={{ padding: '0 16px 12px' }}>
            <ErrorState error={query.error} onRetry={query.refetch} compact />
          </div>
        )}
      </Card>
    </>
  )
}

function Row({ r, tz, index }: { r: EntryExitRecord; tz: string; index: number }) {
  const inside = r.exitUtc == null
  return (
    <tr style={{ animationDelay: `${Math.min(index, 12) * 18}ms` }}>
      <td>
        <span className={s.person}>
          <span className={s.initials} style={{ background: colorFor(r.personId || r.personName) }} aria-hidden>
            {initials(r.personName)}
          </span>
          {r.personName}
        </span>
      </td>
      <td>{genderLabel(r.gender)}</td>
      <td>{r.zoneName || '--'}</td>
      <td>{r.entryUtc ? formatTime(r.entryUtc, tz) : '--'}</td>
      <td>{inside ? <span className={s.inside}>Inside</span> : formatTime(r.exitUtc!, tz)}</td>
      <td className={inside ? s.muted : undefined}>{formatDuration(r.dwellMinutes)}</td>
    </tr>
  )
}

function SkeletonRow() {
  return (
    <tr>
      <td>
        <span className={s.person}>
          <Skeleton width={28} height={28} radius={999} />
          <Skeleton width={120} height={12} />
        </span>
      </td>
      {[50, 110, 64, 64, 44].map((w, i) => (
        <td key={i}>
          <Skeleton width={w} height={12} />
        </td>
      ))}
    </tr>
  )
}
