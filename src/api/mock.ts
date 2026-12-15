import type {
  DemographicsPoint,
  DwellResponse,
  EntryExitRecord,
  EntryExitResponse,
  FootfallResponse,
  OccupancyPoint,
  Site,
} from '@/types/api'
import { HOUR } from '@/lib/time'

/** Deterministic sample data, enabled with VITE_USE_MOCKS=true. */

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms + Math.random() * 300))

function rng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const hash = (str: string) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)

export const mockSites: Site[] = [
  {
    siteId: 'mock-site-1',
    name: 'Avenue Mall',
    city: 'Bengaluru',
    country: 'India',
    timezone: 'Asia/Kolkata',
    zones: [
      { zoneId: 'z1', name: 'Zone A', securityLevel: 'high' },
      { zoneId: 'z2', name: 'Zone B', securityLevel: 'medium' },
      { zoneId: 'z3', name: 'Zone C', securityLevel: 'low' },
    ],
  },
  {
    siteId: 'mock-site-2',
    name: 'Harbour Front',
    city: 'Dubai',
    country: 'UAE',
    timezone: 'Asia/Dubai',
    zones: [{ zoneId: 'z4', name: 'Atrium', securityLevel: 'medium' }],
  },
]

const hourSlots = (from: number, to: number) => {
  const out: number[] = []
  for (let t = Math.floor(from / HOUR) * HOUR; t < to; t += HOUR) out.push(t)
  return out
}
const curve = (t: number) => {
  const h = new Date(t).getUTCHours()
  return 0.55 + 0.45 * Math.sin(((h - 3) / 24) * Math.PI * 2 - Math.PI / 2) * -1
}

export const mockApi = {
  async sites() {
    await delay()
    return mockSites
  },
  async footfall(siteId: string, fromUtc: number, toUtc: number): Promise<FootfallResponse> {
    await delay()
    const r = rng(hash(siteId) + Math.floor(fromUtc / HOUR))
    return { siteId, fromUtc, toUtc, footfall: Math.round(((toUtc - fromUtc) / HOUR) * (90 + r() * 40)) }
  },
  async dwell(siteId: string, fromUtc: number, toUtc: number): Promise<DwellResponse> {
    await delay()
    const r = rng(hash(siteId) + Math.floor(fromUtc / HOUR))
    return { siteId, fromUtc, toUtc, avgDwellMinutes: +(6 + r() * 6).toFixed(2), dwellRecords: 1200 }
  },
  async occupancy(siteId: string, fromUtc: number, toUtc: number): Promise<OccupancyPoint[]> {
    await delay()
    const r = rng(hash(siteId))
    return hourSlots(fromUtc, toUtc).map((ts) => ({ ts, value: Math.round(120 + 90 * curve(ts) + r() * 18) }))
  },
  async demographics(siteId: string, fromUtc: number, toUtc: number): Promise<DemographicsPoint[]> {
    await delay()
    const r = rng(hash(siteId) + 3)
    return hourSlots(fromUtc, toUtc).map((ts) => {
      const base = 100 + 80 * curve(ts)
      return { ts, male: Math.round(base * 1.15 + r() * 15), female: Math.round(base * 0.9 + r() * 15) }
    })
  },
  async entries(siteId: string, fromUtc: number, toUtc: number, pageNumber: number, pageSize: number): Promise<EntryExitResponse> {
    await delay()
    const names = ['Alice Johnson', 'Brian Smith', 'Catherine Lee', 'David Brown', 'Eva White', 'Frank Green', 'Grace Taylor', 'Henry Wilson', 'Isabella Martinez', 'Jack Thompson', 'Katherine Anderson', 'Liam Patel', 'Maya Rao', 'Noah Kim']
    const total = 137
    const r = rng(hash(siteId) + pageNumber)
    const records: EntryExitRecord[] = Array.from({ length: Math.min(pageSize, Math.max(0, total - (pageNumber - 1) * pageSize)) }, (_, i) => {
      const idx = (pageNumber - 1) * pageSize + i
      const entryUtc = toUtc - idx * 4 * 60_000 - Math.round(r() * 60_000)
      const inside = idx < 3 || r() < 0.12
      const dwell = Math.round(5 + r() * 40)
      return {
        personId: `p-${idx}`,
        personName: names[idx % names.length],
        gender: idx % 2 ? 'male' : 'female',
        zoneId: 'z1',
        zoneName: ['Zone A', 'Zone B', 'Zone C'][idx % 3],
        severity: ['high', 'medium', 'low'][idx % 3],
        entryUtc: Math.max(fromUtc, entryUtc),
        exitUtc: inside ? null : entryUtc + dwell * 60_000,
        dwellMinutes: inside ? null : dwell,
      }
    })
    return { siteId, totalRecords: total, totalPages: Math.ceil(total / pageSize), pageNumber, pageSize, records }
  },
}
