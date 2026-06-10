/** Build query string from a plain object. Skips null/undefined values; expands arrays. */
export function qs(params: object | undefined | null): string {
  if (!params) return ''
  const parts: string[] = []
  for (const [k, v] of Object.entries(params as Record<string, unknown>)) {
    if (v == null) continue
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item == null) continue
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(item)))
      }
    } else {
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
    }
  }
  return parts.length ? '?' + parts.join('&') : ''
}
