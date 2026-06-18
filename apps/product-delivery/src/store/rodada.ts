import { defineStore } from 'pinia'
import { computed } from 'vue'
import { state, persist } from './state'
import type { Sinal, SinalEstado } from '@/types'

export const useRodadaStore = defineStore('rodada', () => {
  const rodada = computed(() => state.rodada)
  const atas = computed(() => state.atas)
  const restantes = computed(() =>
    state.rodada ? state.rodada.fila.length - state.rodada.i : 0,
  )
  const atual = computed<string | null>(() =>
    state.rodada && state.rodada.i < state.rodada.fila.length
      ? state.rodada.fila[state.rodada.i] ?? null
      : null,
  )
  const concluida = computed(() =>
    !!state.rodada && state.rodada.i >= state.rodada.fila.length,
  )

  function iniciar(candidatos: Sinal[]) {
    state.rodada = { fila: candidatos.map(x => x.code), i: 0, dec: [] }
    persist()
  }

  // Registra a decisão do candidato atual e avança a fila.
  function registrarDecisao(acao: SinalEstado | string, motivo?: string) {
    const r = state.rodada
    if (!r) return
    const code = r.fila[r.i]
    if (!code) return
    const x = state.sinais.find(s => s.code === code)
    if (x) {
      x.estado = acao as SinalEstado
      if (motivo) x.motivo = motivo
      if (acao === 'triado' && !x.mat) { x.mat = 46; x.dim = 'sem medida' }
    }
    r.dec.push({ code, acao, m: motivo })
    r.i++
    persist()
  }

  function pular() {
    if (state.rodada) { state.rodada.i++; persist() }
  }

  // Desfaz a última decisão, devolvendo o sinal à fila.
  function desfazer() {
    const r = state.rodada
    if (!r || !r.dec.length) return null
    const last = r.dec.pop()!
    const x = state.sinais.find(s => s.code === last.code)
    if (x) { x.estado = 'candidato'; delete x.motivo }
    r.i = r.fila.indexOf(last.code)
    persist()
    return last.code
  }

  function abandonar() {
    state.rodada = null
    persist()
  }

  // Encerra a rodada e materializa a ata (registro-de-triagem).
  function encerrar() {
    if (!state.rodada) return
    state.atas.unshift({ q: new Date().toLocaleDateString('pt-BR'), itens: state.rodada.dec })
    state.rodada = null
    persist()
  }

  return {
    rodada, atas, restantes, atual, concluida,
    iniciar, registrarDecisao, pular, desfazer, abandonar, encerrar,
  }
})
