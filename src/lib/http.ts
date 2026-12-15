import { env } from '@/config/env'

export class ApiError extends Error {
  readonly status: number
  readonly isTimeout: boolean

  constructor(message: string, status: number, isTimeout = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isTimeout = isTimeout
  }
}

type TokenGetter = () => string | null
type UnauthorizedHandler = () => void

let getToken: TokenGetter = () => null
let onUnauthorized: UnauthorizedHandler = () => {}

/** Wired once by AuthProvider so the HTTP layer stays framework-agnostic. */
export function configureHttp(opts: { getToken: TokenGetter; onUnauthorized: UnauthorizedHandler }) {
  getToken = opts.getToken
  onUnauthorized = opts.onUnauthorized
}

interface RequestOptions {
  method?: 'GET' | 'POST'
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
  /** Skip the Authorization header (e.g. login). */
  anonymous?: boolean
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, timeoutMs = env.apiTimeoutMs, anonymous } = opts

  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort, { once: true })

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = anonymous ? null : getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    const res = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })

    const text = await res.text()
    let data: unknown = null
    try {
      data = text ? JSON.parse(text) : null
    } catch {
      data = null
    }

    if (!res.ok) {
      if (res.status === 401 && !anonymous) onUnauthorized()
      const d = (data ?? {}) as Record<string, unknown>
      const serverMsg = d.errorMessage ?? d.error ?? d.message
      const msg = typeof serverMsg === 'string' && res.status < 500 ? serverMsg : statusMessage(res.status)
      throw new ApiError(msg, res.status)
    }
    return data as T
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (controller.signal.aborted) {
      if (timedOut) throw new ApiError('The server took too long to respond.', 0, true)
      throw err // caller-initiated abort: let callers ignore it
    }
    throw new ApiError('Network error – check your connection.', 0)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

function statusMessage(status: number) {
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have access to this resource.'
  if (status === 404) return 'Requested resource was not found.'
  if (status === 502 || status === 503 || status === 504) return 'The analytics service is temporarily unavailable.'
  if (status >= 500) return 'Something went wrong on the server.'
  return `Request failed (${status}).`
}

export const isAbortError = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'
