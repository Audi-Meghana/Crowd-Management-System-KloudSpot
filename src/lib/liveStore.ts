import type { AlertEvent, LiveOccupancyEvent } from '@/types/api'

/**
 * External store for high-frequency socket data. Components subscribe via
 * useSyncExternalStore and only re-render for the slice they read, so a
 * burst of events never re-renders the whole tree.
 */

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

interface LiveState {
  status: ConnectionStatus
  occupancy: Record<string, LiveOccupancyEvent>
  /** Recent live points per site for sparkline/live chart extension. */
  alerts: AlertEvent[]
  lastSeenAlertTs: number
}

const MAX_ALERTS = 200

let state: LiveState = { status: 'disconnected', occupancy: {}, alerts: [], lastSeenAlertTs: Date.now() }
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((l) => l())

export const liveStore = {
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  get: () => state,
  setStatus(status: ConnectionStatus) {
    if (state.status === status) return
    state = { ...state, status }
    emit()
  },
  pushOccupancy(e: LiveOccupancyEvent) {
    state = { ...state, occupancy: { ...state.occupancy, [e.siteId]: e } }
    emit()
  },
  pushAlert(a: AlertEvent) {
    if (state.alerts.some((x) => x.eventId === a.eventId)) return
    state = { ...state, alerts: [a, ...state.alerts].slice(0, MAX_ALERTS) }
    emit()
  },
  markAlertsSeen() {
    state = { ...state, lastSeenAlertTs: Date.now() }
    emit()
  },
  reset() {
    state = { status: 'disconnected', occupancy: {}, alerts: [], lastSeenAlertTs: Date.now() }
    emit()
  },
}
