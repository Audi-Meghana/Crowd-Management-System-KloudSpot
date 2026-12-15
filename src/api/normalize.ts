import type { DemographicsPoint, EntryExitRecord, EntryExitResponse, OccupancyPoint } from '@/types/api'

/**
 * The occupancy and demographics responses are not schema-documented in
 * Swagger, so these adapters accept the common shapes defensively and map
 * them to a single internal model. Components never touch raw payloads.
 */

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

const ARRAY_KEYS = ['buckets', 'data', 'series', 'results', 'result', 'items', 'records', 'hours', 'timeseries']

function findArray(raw: unknown): Obj[] {
  if (Array.isArray(raw)) return raw.filter(isObj)
  if (!isObj(raw)) return []
  for (const k of ARRAY_KEYS) {
    const v = raw[k]
    if (Array.isArray(v)) return v.filter(isObj)
    if (isObj(v)) {
      const nested = findArray(v)
      if (nested.length) return nested
    }
  }
  const first = Object.values(raw).find(Array.isArray)
  return Array.isArray(first) ? first.filter(isObj) : []
}

function num(o: Obj, keys: string[]): number | null {
  for (const k of keys) {
    const v = o[k]
    if (typeof v === 'number' && Number.isFinite(v)) return v
    if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v)
  }
  return null
}

const TIME_KEYS = ['utc', 'ts', 'timestamp', 'bucketStartUtc', 'bucketUtc', 'hourUtc', 'fromUtc', 'startUtc', 'time', 'hour', 'bucket', 'local']

function time(o: Obj): number | null {
  for (const k of TIME_KEYS) {
    const v = o[k]
    if (typeof v === 'number' && v > 1e11) return v // epoch millis
    if (typeof v === 'number' && v > 1e9) return v * 1000 // epoch seconds
    if (typeof v === 'string') {
      const t = Date.parse(v)
      if (!Number.isNaN(t)) return t
    }
  }
  return null
}

export function normalizeOccupancy(raw: unknown): OccupancyPoint[] {
  return findArray(raw)
    .map((o) => ({
      ts: time(o),
      value: num(o, ['avg', 'avgOccupancy', 'occupancy', 'count', 'value', 'avgCount', 'people', 'total']),
    }))
    .filter((p): p is OccupancyPoint => p.ts != null && p.value != null)
    .sort((a, b) => a.ts - b.ts)
}

export function normalizeDemographics(raw: unknown): DemographicsPoint[] {
  return findArray(raw)
    .map((o) => {
      const g = isObj(o.gender) ? o.gender : isObj(o.genderCount) ? o.genderCount : isObj(o.counts) ? o.counts : o
      return {
        ts: time(o),
        male: num(g, ['male', 'males', 'maleCount', 'Male', 'm']),
        female: num(g, ['female', 'females', 'femaleCount', 'Female', 'f']),
      }
    })
    .filter((p): p is DemographicsPoint => p.ts != null && (p.male != null || p.female != null))
    .map((p) => ({ ts: p.ts, male: p.male ?? 0, female: p.female ?? 0 }))
    .sort((a, b) => a.ts - b.ts)
}

export function normalizeEntries(raw: unknown, pageNumber: number, pageSize: number): EntryExitResponse {
  const o = isObj(raw) ? raw : {}
  const records = findArray(raw).map((r): EntryExitRecord => ({
    personId: String(r.personId ?? r.id ?? ''),
    personName: String(r.personName ?? r.name ?? 'Unknown'),
    gender: typeof r.gender === 'string' ? r.gender : typeof r.sex === 'string' ? r.sex : null,
    zoneId: String(r.zoneId ?? ''),
    zoneName: String(r.zoneName ?? ''),
    severity: String(r.severity ?? ''),
    entryUtc: num(r, ['entryUtc']) ?? 0,
    entryLocal: typeof r.entryLocal === 'string' ? r.entryLocal : undefined,
    exitUtc: num(r, ['exitUtc']),
    exitLocal: typeof r.exitLocal === 'string' ? r.exitLocal : null,
    dwellMinutes: num(r, ['dwellMinutes']),
  }))
  const totalRecords = num(o, ['totalRecords', 'total', 'count']) ?? records.length
  return {
    siteId: String(o.siteId ?? ''),
    totalRecords,
    totalPages: num(o, ['totalPages']) ?? Math.max(1, Math.ceil(totalRecords / pageSize)),
    pageNumber: num(o, ['pageNumber', 'page']) ?? pageNumber,
    pageSize: num(o, ['pageSize']) ?? pageSize,
    records,
  }
}
