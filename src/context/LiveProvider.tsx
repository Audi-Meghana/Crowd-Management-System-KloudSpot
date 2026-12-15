import { useEffect, type ReactNode } from 'react'
import { io } from 'socket.io-client'
import { env } from '@/config/env'
import { liveStore } from '@/lib/liveStore'
import type { AlertEvent, LiveOccupancyEvent } from '@/types/api'
import { useAuth } from './useAuth'

/** Owns the single Socket.IO connection for the authenticated session. */
export function LiveProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()

  useEffect(() => {
    if (!token) return
    liveStore.setStatus('connecting')
    const socket = io(env.socketUrl, {
      transports: ['websocket'],
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 10_000,
    })

    socket.on('connect', () => liveStore.setStatus('connected'))
    socket.on('disconnect', () => liveStore.setStatus('disconnected'))
    socket.on('connect_error', () => liveStore.setStatus('disconnected'))
    socket.on('live_occupancy', (e: LiveOccupancyEvent) => {
      if (e && typeof e.siteId === 'string') liveStore.pushOccupancy(e)
    })
    socket.on('alert', (a: AlertEvent) => {
      if (a && typeof a.eventId === 'string') liveStore.pushAlert(a)
    })

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
      liveStore.reset()
    }
  }, [token])

  return <>{children}</>
}
