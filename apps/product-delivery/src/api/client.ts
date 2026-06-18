// Cliente HTTP fino para a API ProjectsDelivery (.NET) via proxy `/api` do Vite
// (target http://localhost:5100 — ver vite.config.ts). Mesma abordagem do apps/pm.
//
// Convenção: funções de leitura/escrita lançam ApiError em falha; as stores
// capturam e caem no seed/estado local (modo offline) quando a API não responde.

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly payload?: unknown) {
    super(message)
    this.name = 'ApiError'
  }
}

async function parse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as unknown as T
  const text = await res.text()
  if (!text) return undefined as unknown as T
  try {
    return JSON.parse(text) as T
  } catch {
    return text as unknown as T
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch('/api' + path, {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body == null ? undefined : JSON.stringify(body),
    })
  } catch (e) {
    throw new ApiError((e as Error)?.message ?? 'Network error', 0)
  }
  if (!res.ok) {
    const payload = await parse<unknown>(res).catch(() => undefined)
    const msg =
      (payload && typeof payload === 'object' && 'title' in payload && typeof payload.title === 'string'
        ? payload.title
        : undefined) ?? `HTTP ${res.status}`
    throw new ApiError(msg, res.status, payload)
  }
  return parse<T>(res)
}

export const apiGet = <T>(path: string) => request<T>('GET', path)
export const apiPost = <T>(path: string, body?: unknown) => request<T>('POST', path, body)
export const apiDelete = <T>(path: string) => request<T>('DELETE', path)

/** Sonda rápida: a API está respondendo (com o banco no ar)? Usada para o modo offline. */
export async function apiHealthy(): Promise<boolean> {
  try {
    await apiGet('/demands/signals?pageSize=1')
    return true
  } catch {
    return false
  }
}
