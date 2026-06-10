export type ApiMode = 'mock' | 'live'

export interface ApiOptions extends RequestInit {
  /** Skip Authorization header even if a token is available (e.g. login). */
  anonymous?: boolean
  /** Skip the 401-refresh flow (used internally to avoid infinite loops). */
  skipRefresh?: boolean
}

export interface AuthStorage {
  getToken(): string | null
  getRefreshToken(): string | null
  setTokens(access: string, refresh: string): void
  clearTokens(): void
  /** Called after refresh fails and tokens have been cleared. */
  onLogout?: () => void
}

export interface HttpClientOptions {
  /** Prefix prepended to relative paths. Default ''. */
  baseUrl?: string
  /** Auth storage. Omit to make the client anonymous. */
  auth?: AuthStorage
  /** Endpoint used to refresh tokens on 401. Default '/auth/refresh'. */
  refreshEndpoint?: string
  /** Custom fetch implementation (for SSR / tests). Defaults to globalThis.fetch. */
  fetchImpl?: typeof fetch
}
