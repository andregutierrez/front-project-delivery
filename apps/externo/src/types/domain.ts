export type SinalStatus = 'triagem' | 'analise' | 'promovido' | 'descartado'

export interface Evidencia {
  dataUrl: string
  nome: string
}

export interface SinalColetado {
  title: string
  literalRequest: string
  pain: string
  suggestedSolution: string
  dimensionDescription: string
  dimensionConfidence: 'Low' | 'Medium' | 'High' | ''
  openQuestions: string[]
  evidencia: Evidencia | null
}

export interface MeuSinal {
  code: string
  titulo: string
  status: SinalStatus
  time: string
}

export function sinalColetadoVazio(): SinalColetado {
  return {
    title: '',
    literalRequest: '',
    pain: '',
    suggestedSolution: '',
    dimensionDescription: '',
    dimensionConfidence: '',
    openQuestions: [],
    evidencia: null,
  }
}
