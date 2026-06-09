import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SinalPm, SinalState, SinalSource } from '@/types/domain'

interface SignalApiDto {
  key: string
  code: string
  title: string
  source: string
  state: string
  pain: { description: string }
  literalRequest: { text: string; sourceContext: string | null }
  occurrences: Array<unknown>
  createdAt: string
}

interface PaginatedResult {
  items: SignalApiDto[]
  pageInfo: { pageNumber: number; pageSize: number; totalCount: number; hasNextPage: boolean }
}

function mapSignal(dto: SignalApiDto): SinalPm {
  return {
    key: dto.key,
    code: dto.code,
    title: dto.title,
    source: dto.source as SinalSource,
    state: dto.state as SinalState,
    pain: dto.pain.description,
    literalRequest: dto.literalRequest.text,
    occurrenceCount: dto.occurrences.length,
    createdAt: dto.createdAt,
  }
}

export const useSinaisPmStore = defineStore('sinaisPm', () => {
  const todos = ref<SinalPm[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const totalCount = ref(0)

  async function carregar(pageSize = 100) {
    loading.value = true
    error.value = null
    try {
      const res = await fetch(`/api/demands/signals?pageSize=${pageSize}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: PaginatedResult = await res.json()
      todos.value = data.items.map(mapSignal)
      totalCount.value = data.pageInfo.totalCount
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erro ao carregar sinais'
    } finally {
      loading.value = false
    }
  }

  function porChave(key: string) {
    return todos.value.find(s => s.key === key)
  }

  async function triar(key: string, rationale: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/demands/signals/${key}/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rationale }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const idx = todos.value.findIndex(s => s.key === key)
      if (idx !== -1) todos.value[idx] = { ...todos.value[idx]!, state: 'Triaged' }
      return true
    } catch {
      return false
    }
  }

  async function descartar(key: string, reasonDescription: string, rationale: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/demands/signals/${key}/discard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reasonDescription, rationale }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const idx = todos.value.findIndex(s => s.key === key)
      if (idx !== -1) todos.value[idx] = { ...todos.value[idx]!, state: 'Discarded' }
      return true
    } catch {
      return false
    }
  }

  async function estacionar(key: string, reasonDescription: string, rationale: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/demands/signals/${key}/park`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reasonDescription, rationale }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const idx = todos.value.findIndex(s => s.key === key)
      if (idx !== -1) todos.value[idx] = { ...todos.value[idx]!, state: 'Parked' }
      return true
    } catch {
      return false
    }
  }

  async function promover(
    key: string,
    snapshot: {
      recurrenceOccurrences: number
      recurrencePeriod: string
      recurrenceSources: string
      recurrenceTrend: string
      dimensionReach: string
      dimensionConfidence: string
      dimensionBasis: string
      gaps: string
      capturedAt: string | null
    },
    rationale: string,
  ): Promise<boolean> {
    try {
      const res = await fetch(`/api/demands/signals/${key}/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshot, rationale }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const idx = todos.value.findIndex(s => s.key === key)
      if (idx !== -1) todos.value[idx] = { ...todos.value[idx]!, state: 'Promoted' }
      return true
    } catch {
      return false
    }
  }

  return { todos, loading, error, totalCount, carregar, porChave, triar, descartar, estacionar, promover }
})
