import { defineStore } from 'pinia'
import { computed } from 'vue'
import { state, persist } from './state'
import { useRodadaStore } from './rodada'
import type { Sinal, SinalEstado } from '@/types'

const ATIVOS_FORA = ['descartado', 'mesclado']

export const useSinaisStore = defineStore('sinais', () => {
  const sinais = computed(() => state.sinais)
  const filtro = computed(() => state.filtro)

  function by(e: SinalEstado): Sinal[] {
    return state.sinais.filter(x => x.estado === e)
  }
  function sig(code: string): Sinal | undefined {
    return state.sinais.find(x => x.code === code)
  }
  const candidatos = computed(() => by('candidato'))
  const visiveis = computed(() =>
    state.filtro
      ? by(state.filtro as SinalEstado)
      : state.sinais.filter(x => !ATIVOS_FORA.includes(x.estado)),
  )

  function setFiltro(e: string) {
    state.filtro = state.filtro === e ? '' : e
    persist()
  }

  // Gate A — decisão sobre um candidato (justificativa obrigatória exceto Triar).
  function gateA(code: string, acao: SinalEstado, motivo?: string) {
    const x = sig(code)
    if (!x) return
    x.estado = acao
    if (motivo) x.motivo = motivo
    if (acao === 'triado' && !x.mat) { x.mat = 46; x.dim = 'sem medida' }
    persist()
  }

  // Gate B — promove um triado, instanciando o tema.
  function promover(code: string): string {
    const x = sig(code)
    if (!x) return ''
    x.estado = 'promovido'
    x.tema = code === 'SIG-042' ? 'DOS-007' : 'DOS-0' + (10 + Math.floor(Math.random() * 80))
    persist()
    return x.tema
  }

  // Confirma uma mescla: soma evidências no destino; dentro de uma rodada,
  // registra a decisão na sessão; fora dela, marca o sinal como mesclado.
  function doMescla(code: string, alvoCode: string, motivo: string) {
    const x = sig(code)
    const alvo = sig(alvoCode)
    if (alvo) alvo.occ = (alvo.occ || 0) + (x?.occ || 0)
    const rodada = useRodadaStore()
    if (rodada.atual === code) {
      rodada.registrarDecisao('mesclado', motivo)
    } else if (x) {
      x.estado = 'mesclado'
      x.motivo = motivo
      persist()
    }
  }

  // Adiciona um aprendizado de "não avançar" como candidato no backlog.
  function adicionarAprendizado(s: Sinal) {
    state.sinais.unshift(s)
    persist()
  }

  return {
    sinais, filtro, candidatos, visiveis,
    by, sig, setFiltro, gateA, promover, doMescla, adicionarAprendizado,
  }
})
