import type { SinalSource, SinalState } from './domain'

export type BadgeTone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

export const SOURCE_TONE: Record<SinalSource, BadgeTone> = {
  Monitored: 'info',
  Spontaneous: 'warning',
  Combined: 'brand',
}
export const SOURCE_LABEL: Record<SinalSource, string> = {
  Monitored: 'Monitorado',
  Spontaneous: 'Espontâneo',
  Combined: 'Combinado',
}

export const STATE_TONE: Record<SinalState, BadgeTone> = {
  Candidate: 'neutral',
  Triaged: 'info',
  Discarded: 'danger',
  Merged: 'neutral',
  Parked: 'neutral',
  Promoted: 'success',
}
export const STATE_LABEL: Record<SinalState, string> = {
  Candidate: 'Candidato',
  Triaged: 'Triado',
  Discarded: 'Descartado',
  Merged: 'Fundido',
  Parked: 'Estacionado',
  Promoted: 'Promovido',
}
