/** Contracts from the backend Swagger spec (/api-docs). */

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
  /** Expiry as epoch millis */
  expiresAt: number
}

export type SecurityLevel = 'high' | 'medium' | 'low'

export interface Zone {
  zoneId: string
  name: string
  securityLevel: SecurityLevel
}

export interface Site {
  siteId: string
  name: string
  city: string
  country: string
  timezone: string
  zones: Zone[]
}

export interface TimeRangeRequest {
  siteId: string
  fromUtc: number
  toUtc: number
}

export interface FootfallResponse extends TimeRangeRequest {
  footfall: number
}

export interface DwellResponse extends TimeRangeRequest {
  avgDwellMinutes: number
  dwellRecords: number
}

export interface OccupancyPoint {
  ts: number
  value: number
}

export interface DemographicsPoint {
  ts: number
  male: number
  female: number
}

export interface EntryExitRequest extends TimeRangeRequest {
  pageSize: number
  pageNumber: number
}

export interface EntryExitRecord {
  personId: string
  personName: string
  gender?: string | null
  zoneId: string
  zoneName: string
  severity: string
  entryUtc: number
  entryLocal?: string
  exitUtc: number | null
  exitLocal?: string | null
  dwellMinutes: number | null
}

export interface EntryExitResponse {
  siteId: string
  totalRecords: number
  totalPages: number
  pageNumber: number
  pageSize: number
  records: EntryExitRecord[]
}

/* ---------- Socket.IO payloads (observed on the staging server) ---------- */

export type Severity = 'high' | 'medium' | 'low'

export interface AlertEvent {
  ts: number
  eventId: string
  direction: 'entry' | 'exit'
  personId: string
  personName: string
  severity: Severity
  zoneId: string
  zoneName: string
  siteId: string
  siteName: string
}

export interface LiveOccupancyEvent {
  ts: number
  siteId: string
  siteOccupancy: number
  zoneId: string
  zoneOccupancy: number
  genderCount?: { male: number; female: number }
}
