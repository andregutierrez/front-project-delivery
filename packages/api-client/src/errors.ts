export class ApiError extends Error {
  readonly status: number
  readonly traceId?: string
  readonly payload?: unknown

  constructor(message: string, status: number, payload?: unknown, traceId?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
    this.traceId = traceId
  }
}
