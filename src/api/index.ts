import { env } from '@/config/env'
import { request } from '@/lib/http'
import type {
  DemographicsPoint,
  DwellResponse,
  EntryExitResponse,
  FootfallResponse,
  LoginRequest,
  LoginResponse,
  OccupancyPoint,
  Site,
  TimeRangeRequest,
} from '@/types/api'
import { mockApi } from './mock'
import { normalizeDemographics, normalizeEntries, normalizeOccupancy } from './normalize'

/**
 * Single entry point for all backend calls. Pages and hooks depend on this
 * module only, so swapping transport (mock / REST / a future GraphQL layer)
 * never touches UI code.
 */

type Opts = { signal?: AbortSignal }

export const authApi = {
  login: (body: LoginRequest) =>
    request<LoginResponse>('/api/auth/login', { method: 'POST', body, anonymous: true, timeoutMs: 20_000 }),
}

export const sitesApi = {
  list: ({ signal }: Opts = {}) =>
    env.useMocks ? mockApi.sites() : request<Site[]>('/api/sites', { signal, timeoutMs: 20_000 }),
}

export const analyticsApi = {
  footfall: (q: TimeRangeRequest, { signal }: Opts = {}) =>
    env.useMocks
      ? mockApi.footfall(q.siteId, q.fromUtc, q.toUtc)
      : request<FootfallResponse>('/api/analytics/footfall', { method: 'POST', body: q, signal }),

  dwell: (q: TimeRangeRequest, { signal }: Opts = {}) =>
    env.useMocks
      ? mockApi.dwell(q.siteId, q.fromUtc, q.toUtc)
      : request<DwellResponse>('/api/analytics/dwell', { method: 'POST', body: q, signal }),

  occupancy: async (q: TimeRangeRequest, { signal }: Opts = {}): Promise<OccupancyPoint[]> =>
    env.useMocks
      ? mockApi.occupancy(q.siteId, q.fromUtc, q.toUtc)
      : normalizeOccupancy(await request<unknown>('/api/analytics/occupancy', { method: 'POST', body: q, signal })),

  demographics: async (q: TimeRangeRequest, { signal }: Opts = {}): Promise<DemographicsPoint[]> =>
    env.useMocks
      ? mockApi.demographics(q.siteId, q.fromUtc, q.toUtc)
      : normalizeDemographics(await request<unknown>('/api/analytics/demographics', { method: 'POST', body: q, signal })),

  entries: async (
    q: TimeRangeRequest & { pageNumber: number; pageSize: number },
    { signal }: Opts = {},
  ): Promise<EntryExitResponse> =>
    env.useMocks
      ? mockApi.entries(q.siteId, q.fromUtc, q.toUtc, q.pageNumber, q.pageSize)
      : normalizeEntries(
          await request<unknown>('/api/analytics/entry-exit', { method: 'POST', body: q, signal }),
          q.pageNumber,
          q.pageSize,
        ),
}
