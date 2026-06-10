import { ApiError } from './errors'
import { qs } from './qs'
import type { ApiOptions, HttpClientOptions } from './types'

export interface HttpClient {
  api<T = unknown>(path: string, init?: ApiOptions): Promise<T>
  qs: typeof qs
  ApiError: typeof ApiError
}

export function createHttpClient(options: HttpClientOptions = {}): HttpClient {
  const baseUrl = options.baseUrl ?? ''
  const auth = options.auth
  const refreshEndpoint = options.refreshEndpoint ?? '/auth/refresh'
  const fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis)

  function buildUrl(path: string): string {
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    if (baseUrl && path.startsWith(baseUrl)) return path
    if (path.startsWith('/')) return baseUrl + path
    return baseUrl + '/' + path
  }

  function withAuthHeaders(init: RequestInit | undefined, token: string | null): RequestInit {
    const headers = new Headers(init?.headers)
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', 'Bearer ' + token)
    }
    if (init?.body != null && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json')
    }
    return { ...init, headers }
  }

  async function parseError(res: Response): Promise<ApiError> {
    let payload: unknown
    let message = res.statusText || 'HTTP ' + res.status
    let traceId = res.headers.get('x-trace-id') ?? res.headers.get('traceparent') ?? undefined
    try {
      const text = await res.text()
      if (text) {
        try {
          payload = JSON.parse(text)
          const obj = payload as Record<string, unknown>
          if (typeof obj?.title === 'string') message = obj.title
          else if (typeof obj?.message === 'string') message = obj.message
          else if (typeof obj?.detail === 'string') message = obj.detail
          if (typeof obj?.traceId === 'string') traceId = obj.traceId
        } catch {
          payload = text
          if (text.length < 200) message = text
        }
      }
    } catch {
      // ignore body read errors
    }
    return new ApiError(message, res.status, payload, traceId)
  }

  let refreshInFlight: Promise<string | null> | null = null

  async function tryRefresh(): Promise<string | null> {
    if (!auth) return null
    if (refreshInFlight) return refreshInFlight
    const refreshToken = auth.getRefreshToken()
    if (!refreshToken) return null
    refreshInFlight = (async () => {
      try {
        const res = await fetchImpl(buildUrl(refreshEndpoint), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ refreshToken }),
        })
        if (!res.ok) return null
        const json = (await res.json()) as { accessToken?: string; refreshToken?: string }
        if (!json?.accessToken || !json?.refreshToken) return null
        auth.setTokens(json.accessToken, json.refreshToken)
        return json.accessToken
      } catch {
        return null
      } finally {
        refreshInFlight = null
      }
    })()
    return refreshInFlight
  }

  async function api<T = unknown>(path: string, init?: ApiOptions): Promise<T> {
    const url = buildUrl(path)
    const token = init?.anonymous || !auth ? null : auth.getToken()
    const reqInit = withAuthHeaders(init, token)

    let res: Response
    try {
      res = await fetchImpl(url, reqInit)
    } catch (err) {
      throw new ApiError((err as Error)?.message ?? 'Network error', 0)
    }

    if (res.status === 401 && !init?.skipRefresh && !init?.anonymous && auth) {
      const newToken = await tryRefresh()
      if (newToken) {
        const retryInit: ApiOptions = { ...init, skipRefresh: true }
        const retried = await fetchImpl(url, withAuthHeaders(retryInit, newToken))
        if (retried.ok) return parseOk<T>(retried)
        throw await parseError(retried)
      }
      auth.clearTokens()
      auth.onLogout?.()
      throw await parseError(res)
    }

    if (!res.ok) throw await parseError(res)
    return parseOk<T>(res)
  }

  return { api, qs, ApiError }
}

async function parseOk<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as unknown as T
  const ct = res.headers.get('content-type') ?? ''
  if (ct.includes('application/json')) {
    return (await res.json()) as T
  }
  const text = await res.text()
  if (!text) return undefined as unknown as T
  try {
    return JSON.parse(text) as T
  } catch {
    return text as unknown as T
  }
}
