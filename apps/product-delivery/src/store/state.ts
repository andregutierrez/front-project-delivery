// Estado compartilhado da F01 — uma fonte de verdade reativa, persistida em
// localStorage (chave versionada). As 4 stores (sinais, rodada, tema,
// iniciativas) leem/escrevem fatias deste mesmo objeto, espelhando o `S` único
// do protótipo, e chamam `persist()` após cada mutação.
import { reactive } from 'vue'
import { fresh, type AppState } from '@/seed'

export const STORAGE_KEY = 'pd-app-v1'

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AppState>
      if (saved && Array.isArray(saved.sinais)) return { ...fresh(), ...saved }
    }
  } catch {
    /* estado corrompido — recomeça do seed */
  }
  return fresh()
}

export const state = reactive<AppState>(load())

export function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* quota/permissão — segue só em memória */
  }
}

export function resetDemo(): void {
  Object.assign(state, fresh())
  persist()
}
