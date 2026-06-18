// Integração com o módulo `demands` da API ProjectsDelivery.
// Cobre o Radar (signals: listar, Gate A triar/parquear/descartar, Gate B promover,
// mescla) e a lista de Temas (context-dossiers). Mapeia os DTOs da API para os
// tipos de domínio do app.
//
// NOTA: os valores de `state`/`source` na API são strings livres (sem enum no
// OpenAPI). Os mapas abaixo são best-effort e estão registrados como pendência
// de verificação em docs/API-PENDENCIAS.md (banco fora → não verificável agora).
import { apiGet, apiPost } from './client'
import type { Sinal, SinalEstado, SinalOrigem, Tema } from '@/types'

interface PaginatedResult<T> {
  items: T[]
  pageInfo: { totalCount: number; hasNextPage: boolean }
}

interface ApiSignal {
  key: string
  code: string
  title: string
  source: string
  state: string
  pain: { description: string }
  literalRequest: { text: string }
  occurrences: unknown[]
  lastDedupRecommendation: string | null
  lastDedupRecommendedTargetKey: string | null
}

interface ApiDossier {
  key: string
  code: string
  title: string
  state: string
  promotedSignal: { signalCode: string }
  updatedAt: string
}

const ESTADO: Record<string, SinalEstado> = {
  Captured: 'candidato', New: 'candidato', Candidate: 'candidato', Open: 'candidato',
  Triaged: 'triado', Promoted: 'promovido', Parked: 'parqueado',
  Discarded: 'descartado', Merged: 'mesclado',
}
const ORIGEM: Record<string, SinalOrigem> = {
  Spontaneous: 'Espontâneo', Monitored: 'Monitorado', Combined: 'Combinado',
}

function mapSinal(d: ApiSignal): Sinal {
  return {
    key: d.key,
    code: d.code,
    t: d.title,
    dor: d.pain?.description ?? '—',
    pedido: d.literalRequest?.text ?? '—',
    origem: ORIGEM[d.source] ?? 'Monitorado',
    occ: d.occurrences?.length ?? 0,
    estado: ESTADO[d.state] ?? 'candidato',
  }
}

function mapTema(d: ApiDossier): Tema {
  return {
    code: d.code,
    t: d.title,
    estado: d.state,
    sinal: d.promotedSignal?.signalCode ?? '—',
    upd: d.updatedAt ? new Date(d.updatedAt).toLocaleDateString('pt-BR') : '—',
    prog: 0,
  }
}

export async function listSignals(pageSize = 100): Promise<Sinal[]> {
  const res = await apiGet<PaginatedResult<ApiSignal>>(`/demands/signals?pageSize=${pageSize}`)
  return res.items.map(mapSinal)
}

export const triageSignal = (key: string, rationale: string) =>
  apiPost(`/demands/signals/${key}/triage`, { rationale })

export const parkSignal = (key: string, reasonDescription: string, rationale: string) =>
  apiPost(`/demands/signals/${key}/park`, { reasonDescription, rationale })

export const discardSignal = (key: string, reasonDescription: string, rationale: string) =>
  apiPost(`/demands/signals/${key}/discard`, { reasonDescription, rationale })

export const mergeSignal = (key: string, targetSignalKey: string, rationale: string) =>
  apiPost(`/demands/signals/${key}/merge`, { targetSignalKey, rationale })

export interface MaturitySnapshot {
  recurrenceOccurrences: number
  recurrencePeriod: string
  recurrenceSources: string
  recurrenceTrend: string
  dimensionReach: string
  dimensionConfidence: string
  dimensionBasis: string
  gaps: string
  capturedAt: string | null
}

export const promoteSignal = (key: string, snapshot: MaturitySnapshot, rationale: string) =>
  apiPost(`/demands/signals/${key}/promote`, { snapshot, rationale })

export async function listDossiers(pageSize = 100): Promise<Tema[]> {
  const res = await apiGet<PaginatedResult<ApiDossier>>(`/demands/context-dossiers?pageSize=${pageSize}`)
  return res.items.map(mapTema)
}
