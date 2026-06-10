/** Tempo relativo em pt-BR (ex.: "há 3h", "há 2 dias"). */
export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `há ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days} dia${days !== 1 ? 's' : ''}`
  const months = Math.floor(days / 30)
  return `há ${months} mês${months !== 1 ? 'es' : ''}`
}
