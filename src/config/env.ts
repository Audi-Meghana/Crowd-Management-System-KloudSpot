const DEFAULT_HOST = 'https://hiring-dev.internal.kloudspot.com'

const trimSlash = (v: string) => v.replace(/\/+$/, '')

export const env = {
  apiBaseUrl: trimSlash(import.meta.env.VITE_API_BASE_URL || DEFAULT_HOST),
  socketUrl: trimSlash(import.meta.env.VITE_SOCKET_URL || DEFAULT_HOST),
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 60_000,
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
} as const
