import { defineStore } from 'pinia'
import type { EntrevistaResumo } from '@/types/domain'

interface InterviewApiDto {
  key: string
  code: string
  participantProfileDescription: string
  channel: string | null
  interviewDate: string
  state: string
  origin: string
}

function mapEntrevista(dto: InterviewApiDto): EntrevistaResumo {
  return {
    key: dto.key,
    code: dto.code,
    participantProfileDescription: dto.participantProfileDescription,
    channel: dto.channel ?? null,
    interviewDate: dto.interviewDate,
    state: dto.state as EntrevistaResumo['state'],
    origin: dto.origin as EntrevistaResumo['origin'],
  }
}

export const useEntrevistasStore = defineStore('entrevistas', () => {
  async function buscarPorDossie(dossierKey: string): Promise<EntrevistaResumo[]> {
    try {
      const res = await fetch(`/api/research/interviews/by-dossier/${dossierKey}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: InterviewApiDto[] = await res.json()
      return data.map(mapEntrevista)
    } catch {
      return []
    }
  }

  async function registrar(params: {
    dossierKey: string
    dossierCode: string
    dossierTitle: string
    participantProfileDescription: string
    channel: string | null
    interviewDate: string
  }): Promise<{ key: string; code: string } | null> {
    try {
      const res = await fetch('/api/research/interviews/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participantProfileDescription: params.participantProfileDescription,
          channel: params.channel || null,
          interviewDate: params.interviewDate,
          script: null,
          theme: {
            dossierKey: params.dossierKey,
            dossierCode: params.dossierCode,
            dossierTitle: params.dossierTitle,
            capturedAt: null,
          },
          metadataGaps: null,
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch {
      return null
    }
  }

  return { buscarPorDossie, registrar }
})
