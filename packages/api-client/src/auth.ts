import type { AuthStorage } from './types'

export interface LocalStorageAuthOptions {
  tokenKey?: string
  refreshKey?: string
  userKey?: string
  /** Hook called after refresh fails. Use to emit logout events. */
  onLogout?: () => void
}

export interface LocalStorageAuth extends AuthStorage {
  readonly tokenKey: string
  readonly refreshKey: string
  readonly userKey: string
  getUser<T = unknown>(): T | null
  setUser(u: unknown | null): void
  isAuthenticated(): boolean
}

function safeGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value)
  } catch {
    // ignore quota / unavailable
  }
}

function safeRemove(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function createLocalStorageAuth(opts: LocalStorageAuthOptions = {}): LocalStorageAuth {
  const tokenKey = opts.tokenKey ?? 'auth:token'
  const refreshKey = opts.refreshKey ?? 'auth:refresh'
  const userKey = opts.userKey ?? 'auth:user'

  return {
    tokenKey,
    refreshKey,
    userKey,
    onLogout: opts.onLogout,
    getToken: () => safeGet(tokenKey),
    getRefreshToken: () => safeGet(refreshKey),
    setTokens: (access, refresh) => {
      safeSet(tokenKey, access)
      safeSet(refreshKey, refresh)
    },
    clearTokens: () => {
      safeRemove(tokenKey)
      safeRemove(refreshKey)
      safeRemove(userKey)
    },
    getUser: <T,>() => {
      const raw = safeGet(userKey)
      if (!raw) return null
      try {
        return JSON.parse(raw) as T
      } catch {
        return null
      }
    },
    setUser: (u) => {
      if (u) safeSet(userKey, JSON.stringify(u))
      else safeRemove(userKey)
    },
    isAuthenticated: () => !!safeGet(tokenKey),
  }
}
