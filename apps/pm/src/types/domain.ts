export type SinalState = 'Candidate' | 'Triaged' | 'Discarded' | 'Merged' | 'Parked' | 'Promoted'
export type EntrevistaState = 'Captured' | 'Coded'
export type EntrevistaOrigin = 'Conducted' | 'Imported'
export type SinalSource = 'Monitored' | 'Spontaneous' | 'Combined'
export type DossieState = 'Drafting' | 'Validated'

export interface SinalPm {
  key: string
  code: string
  title: string
  source: SinalSource
  state: SinalState
  pain: string
  literalRequest: string
  occurrenceCount: number
  createdAt: string
}

export interface Dossie {
  key: string
  code: string
  title: string
  state: DossieState
  version: number
  signalCode: string
  signalKey: string
  openedAt: string
}

export interface DossieDetalhe {
  key: string
  code: string
  title: string
  state: DossieState
  version: number
  openedAt: string
  updatedAt: string
  validatedAt: string | null
  revisionReasonDescription: string | null
  supersedesDossierKey: string | null
  supersededByDossierKey: string | null
  promotedSignal: {
    signalKey: string
    signalCode: string
    pain: string
    literalRequest: string
    capturedAt: string
  }
  humanValidation: {
    reflectsReality: boolean
    adjustmentsByHuman: string
    validatedBy: string
    validatedAt: string
  } | null
  sourceMaterials: Array<{ origin: string; content: string; confidence: string }>
  stakeholders: Array<{ key: string; actorDescription: string; involvement: string; evidenceStatus: string; evidenceDescription: string | null }>
  journeySteps: Array<{ order: number; description: string; actor: string; tool: string; origin: string; friction: string | null }>
  journeyVariations: Array<{ description: string }>
  contextGaps: Array<{ code: string; description: string }>
  fragilePremises: Array<{ code: string; statement: string; origin: string; confidence: string; heardFromUser: boolean }>
}

export interface EntrevistaResumo {
  key: string
  code: string
  participantProfileDescription: string
  channel: string | null
  interviewDate: string
  state: EntrevistaState
  origin: EntrevistaOrigin
}
