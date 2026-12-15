import { useSyncExternalStore } from 'react'
import { liveStore } from '@/lib/liveStore'

const sub = liveStore.subscribe

export const useConnectionStatus = () => useSyncExternalStore(sub, () => liveStore.get().status)

export const useLiveOccupancy = (siteId: string | undefined) =>
  useSyncExternalStore(sub, () => (siteId ? liveStore.get().occupancy[siteId] : undefined))

export const useAlerts = () => useSyncExternalStore(sub, () => liveStore.get().alerts)

export const useLastSeenAlertTs = () => useSyncExternalStore(sub, () => liveStore.get().lastSeenAlertTs)
