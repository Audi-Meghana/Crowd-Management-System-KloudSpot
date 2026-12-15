import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isAbortError } from '@/lib/http'

/**
 * Minimal stale-while-revalidate data hook with a shared in-memory cache.
 * - de-duplicates identical in-flight requests across components
 * - a request is aborted only once *no* component is waiting for it
 *   (safe under StrictMode double-mount and quick key changes)
 * - serves cached data instantly when navigating back to a page
 * Kept dependency-free on purpose; swapping in TanStack Query later only
 * changes this file.
 */

interface Entry<T> {
  data?: T
  updatedAt: number
  inflight?: Promise<T>
  controller?: AbortController
  waiters: number
}

const cache = new Map<string, Entry<unknown>>()

function entryFor<T>(key: string): Entry<T> {
  let e = cache.get(key) as Entry<T> | undefined
  if (!e) {
    e = { updatedAt: 0, waiters: 0 }
    cache.set(key, e as Entry<unknown>)
  }
  return e
}

export function invalidateQueries(prefix = '') {
  for (const [k, e] of cache) {
    if (k.startsWith(prefix)) {
      e.controller?.abort()
      cache.delete(k)
    }
  }
}

interface Options {
  enabled?: boolean
  /** ms during which cached data is considered fresh (no refetch). */
  staleTime?: number
}

export interface QueryState<T> {
  data: T | undefined
  error: unknown
  /** No data yet (including while waiting for the query to become enabled). */
  isLoading: boolean
  isFetching: boolean
  refetch: () => void
}

export function useQuery<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  { enabled = true, staleTime = 30_000 }: Options = {},
): QueryState<T> {
  const [state, setState] = useState<{ key: string; data?: T; error?: unknown; fetching: boolean }>(() => ({
    key,
    data: (cache.get(key) as Entry<T> | undefined)?.data,
    fetching: false,
  }))
  const [nonce, setNonce] = useState(0)
  const lastNonce = useRef(0)
  const fetcherRef = useRef(fetcher)
  useLayoutEffect(() => {
    fetcherRef.current = fetcher
  })

  // Reset synchronously when the key changes so we never show another key's data.
  if (state.key !== key) {
    setState({ key, data: (cache.get(key) as Entry<T> | undefined)?.data, fetching: false })
  }

  useEffect(() => {
    if (!enabled) return
    const entry = entryFor<T>(key)
    const forced = nonce !== lastNonce.current
    lastNonce.current = nonce
    const fresh = entry.data !== undefined && Date.now() - entry.updatedAt < staleTime

    if (fresh && !forced) {
      setState({ key, data: entry.data, fetching: false })
      return
    }

    if (!entry.inflight || forced) {
      entry.controller?.abort()
      const controller = new AbortController()
      const p = fetcherRef.current(controller.signal)
      entry.controller = controller
      entry.inflight = p
      p.then(
        (data) => {
          if (entry.inflight !== p) return
          entry.data = data
          entry.updatedAt = Date.now()
          entry.inflight = undefined
        },
        () => {
          if (entry.inflight === p) entry.inflight = undefined
        },
      )
    }

    const promise = entry.inflight!
    let active = true
    entry.waiters++
    setState((s) => ({ ...s, fetching: true, error: undefined }))

    promise.then(
      (data) => {
        if (active) setState({ key, data, fetching: false })
      },
      (error) => {
        if (!active || isAbortError(error)) return
        setState((s) => ({ ...s, error, fetching: false }))
      },
    )

    return () => {
      active = false
      entry.waiters--
      // Defer so a StrictMode remount (or a sibling) can pick the request up.
      setTimeout(() => {
        if (entry.waiters === 0 && entry.inflight === promise) {
          entry.controller?.abort()
          entry.inflight = undefined
        }
      }, 0)
    }
  }, [key, enabled, staleTime, nonce])

  const refetch = useCallback(() => setNonce((n) => n + 1), [])

  return {
    data: state.data,
    error: state.error,
    isLoading: state.data === undefined && !state.error,
    isFetching: state.fetching,
    refetch,
  }
}
