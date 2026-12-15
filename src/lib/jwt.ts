import type { AuthUser } from '@/types/api'

/** Decodes (does not verify) a JWT payload. Verification is the backend's job. */
export function decodeUser(token: string): AuthUser | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const p = JSON.parse(decodeURIComponent(escape(json))) as Record<string, unknown>
    return {
      id: String(p.sub ?? ''),
      email: String(p.email ?? ''),
      name: String(p.name ?? p.email ?? 'User'),
      role: String(p.role ?? 'user'),
      expiresAt: typeof p.exp === 'number' ? p.exp * 1000 : Date.now() + 60 * 60 * 1000,
    }
  } catch {
    return null
  }
}
