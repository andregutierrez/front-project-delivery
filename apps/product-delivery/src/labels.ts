import type { SinalEstado, SinalOrigem } from './types'

type BadgeTone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

export const estadoTone: Record<SinalEstado, BadgeTone> = {
  candidato: 'neutral', triado: 'info', promovido: 'success',
  parqueado: 'neutral', descartado: 'danger', mesclado: 'neutral',
}

export function origemTone(o: SinalOrigem): BadgeTone {
  return o === 'Espontâneo' ? 'warning' : o === 'Combinado' ? 'brand' : 'info'
}
