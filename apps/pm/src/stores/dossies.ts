import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Dossie, DossieDetalhe, DossieState, SinalPm } from '@/types/domain'

interface DossierApiDto {
  key: string
  code: string
  title: string
  state: string
  version: number
  promotedSignal: { signalKey: string; signalCode: string }
  openedAt: string
}

interface PaginatedResult {
  items: DossierApiDto[]
  pageInfo: { pageNumber: number; pageSize: number; totalCount: number; hasNextPage: boolean }
}

function mapDossie(dto: DossierApiDto): Dossie {
  return {
    key: dto.key,
    code: dto.code,
    title: dto.title,
    state: dto.state as DossieState,
    version: dto.version,
    signalCode: dto.promotedSignal.signalCode,
    signalKey: dto.promotedSignal.signalKey,
    openedAt: dto.openedAt,
  }
}

export const useDossiesStore = defineStore('dossies', () => {
  const lista = ref<Dossie[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const totalCount = ref(0)

  async function carregar(pageSize = 100) {
    loading.value = true
    error.value = null
    try {
      const res = await fetch(`/api/demands/context-dossiers?pageSize=${pageSize}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: PaginatedResult = await res.json()
      lista.value = data.items.map(mapDossie)
      totalCount.value = data.pageInfo.totalCount
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erro ao carregar dossiês'
    } finally {
      loading.value = false
    }
  }

  async function criar(titulo: string, sinal: SinalPm): Promise<string | null> {
    error.value = null
    try {
      const res = await fetch('/api/demands/context-dossiers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: titulo,
          promotedSignal: {
            signalKey: sinal.key,
            signalCode: sinal.code,
            pain: sinal.pain,
            literalRequest: sinal.literalRequest,
            capturedAt: null,
          },
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const created: { key: string; code: string } = await res.json()
      lista.value.unshift({
        key: created.key,
        code: created.code,
        title: titulo,
        state: 'Drafting',
        version: 1,
        signalCode: sinal.code,
        signalKey: sinal.key,
        openedAt: new Date().toISOString(),
      })
      return created.code
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erro ao criar dossiê'
      return null
    }
  }

  async function buscar(key: string): Promise<DossieDetalhe | null> {
    try {
      const res = await fetch(`/api/demands/context-dossiers/${key}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const dto = await res.json()
      return {
        key: dto.key,
        code: dto.code,
        title: dto.title,
        state: dto.state as DossieState,
        version: dto.version,
        openedAt: dto.openedAt,
        updatedAt: dto.updatedAt,
        validatedAt: dto.validatedAt ?? null,
        revisionReasonDescription: dto.revisionReasonDescription ?? null,
        supersedesDossierKey: dto.supersedesDossierKey ?? null,
        supersededByDossierKey: dto.supersededByDossierKey ?? null,
        promotedSignal: {
          signalKey: dto.promotedSignal.signalKey,
          signalCode: dto.promotedSignal.signalCode,
          pain: dto.promotedSignal.pain,
          literalRequest: dto.promotedSignal.literalRequest,
          capturedAt: dto.promotedSignal.capturedAt,
        },
        humanValidation: dto.humanValidation ?? null,
        sourceMaterials: dto.sourceMaterials ?? [],
        stakeholders: dto.stakeholders ?? [],
        journeySteps: (dto.journeySteps ?? []).sort((a: { order: number }, b: { order: number }) => a.order - b.order),
        journeyVariations: dto.journeyVariations ?? [],
        contextGaps: dto.contextGaps ?? [],
        fragilePremises: dto.fragilePremises ?? [],
      }
    } catch {
      return null
    }
  }

  async function adicionarStakeholder(
    dossierKey: string,
    actorDescription: string,
    involvement: string,
    evidenceDescription?: string,
  ): Promise<boolean> {
    try {
      const temEvidencia = !!evidenceDescription
      const endpoint = temEvidencia
        ? `/api/demands/context-dossiers/${dossierKey}/stakeholders-with-evidence`
        : `/api/demands/context-dossiers/${dossierKey}/stakeholders-to-confirm`
      const body = temEvidencia
        ? { dossierKey, actorDescription, involvement, evidenceDescription }
        : { dossierKey, actorDescription, involvement }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return true
    } catch {
      return false
    }
  }

  async function removerStakeholder(dossierKey: string, stakeholderKey: string): Promise<boolean> {
    try {
      const res = await fetch(
        `/api/demands/context-dossiers/${dossierKey}/stakeholders/${stakeholderKey}`,
        { method: 'DELETE' },
      )
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return true
    } catch {
      return false
    }
  }

  return { lista, loading, error, totalCount, carregar, criar, buscar, adicionarStakeholder, removerStakeholder }
})
