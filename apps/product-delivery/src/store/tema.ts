import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { state, persist } from './state'
import { useSinaisStore } from './sinais'
import { useIniciativasStore } from './iniciativas'
import { listDossiers } from '@/api/demands'
import type { Decisao } from '@/types'

export const useTemaStore = defineStore('tema', () => {
  // slices do DOS-007
  const stk = computed(() => state.stk)
  const premissas = computed(() => state.premissas)
  const lacunas = computed(() => state.lacunas)
  const materiais = computed(() => state.materiais)
  const imersaoOk = computed(() => state.imersaoOk)
  const roteiro = computed(() => state.roteiro)
  const entrevistas = computed(() => state.entrevistas)
  const saturacao = computed(() => state.saturacao)
  const satConf = computed(() => state.satConf)
  const pquant = computed(() => state.pquant)
  const datasets = computed(() => state.datasets)
  const dimConf = computed(() => state.dimConf)
  const conc = computed(() => state.conc)
  const relComp = computed(() => state.relComp)
  const hips = computed(() => state.hips)
  const probText = computed(() => state.probText)
  const sinteseOk = computed(() => state.sinteseOk)
  const temas = computed(() => state.temas)
  const rotaCurta = computed(() => state.rotaCurta)
  const decisao = computed(() => state.decisao)

  // null = não tentou · true = lista veio da API · false = modo offline (seed)
  const apiOnline = ref<boolean | null>(null)

  // Carrega a lista de temas (context-dossiers) da API; em falha mantém o seed.
  async function carregarTemas(): Promise<void> {
    try {
      const vivos = await listDossiers()
      if (vivos.length) state.temas = vivos
      apiOnline.value = true
      persist()
    } catch {
      apiOnline.value = false
    }
  }

  // badges das sub-etapas (! na Qualitativa até aprovar roteiro; 1 no Competitivo até aceitar)
  function subBadge(id: string): string {
    if (id === 'qualitativa') return state.roteiro.aprovado ? '' : '!'
    if (id === 'competitivo') return state.relComp.aceito ? '' : '1'
    return ''
  }

  // ── Imersão ──
  function confirmarImersao() { state.imersaoOk = true; persist() }

  // ── Qualitativa ──
  function aprovarRoteiro() { state.roteiro.aprovado = true; persist() }
  function codificarEntrevista(code: string) {
    const e = state.entrevistas.find(x => x.code === code)
    if (!e) return
    e.st = 'codificada'
    e.temas = ['confiança no envio']
    state.saturacao = Math.min(95, state.saturacao + 15)
    persist()
  }
  function confirmarSaturacao() { state.satConf = true; state.saturacao = 100; persist() }

  // ── Quantitativa ──
  function marcarColetado(code: string) {
    const d = state.datasets.find(x => x.code === code)
    if (d) { d.st = 'coletado'; persist() }
  }
  function confirmarDimensionamento() { state.dimConf = true; persist() }

  // ── Competitivo ──
  function aceitarRelComp() { state.relComp.aceito = true; persist() }
  function removerConcorrente(i: number) { state.conc.splice(i, 1); persist() }

  // ── Síntese ──
  function setProbText(v: string) { state.probText = v; persist() }
  function confirmarSintese() { state.sinteseOk = true; persist() }

  // ── Visão geral · premissas / stakeholders ──
  function tornarAlvo(i: number) {
    const p = state.premissas[i]
    if (p) { p.alvo = true; persist() }
  }
  function removerStakeholder(t: string) {
    state.stk = state.stk.filter(z => z.t !== t)
    persist()
  }

  // ── Rota curta (HITL) ──
  function aceitarRotaCurta() { state.rotaCurta = true; persist() }
  function recusarRotaCurta() { state.rotaCurta = false; persist() }
  function reabrirRotaCompleta() { state.rotaCurta = false; persist() }

  // ── Hipóteses · Validação ──
  function moverConfianca(i: number, d: number) {
    const h = state.hips[i]
    if (!h) return
    h.conf = Math.max(2, Math.min(98, h.conf + d))
    h.st = d > 0 ? 'fortalecida' : d < -50 ? 'refutada' : 'enfraquecida'
    persist()
  }

  // ── Mesa de Decisão (indelegável) ──
  function decidir(tipo: Decisao['tipo']) {
    state.decisao = { tipo, rc: state.rotaCurta === true }
    if (tipo === 'não avançar') {
      useSinaisStore().adicionarAprendizado({
        code: 'SIG-046',
        t: 'Aprendizado: exportação (não avançado)',
        dor: 'Racional de não-priorização — realimenta o Sensing.',
        pedido: '—', origem: 'Combinado', occ: 1, estado: 'candidato',
      })
    } else {
      useIniciativasStore().instanciar()
    }
    persist()
  }
  function desfazerDecisao() {
    state.decisao = null
    useIniciativasStore().limpar()
    state.sinais = state.sinais.filter(x => x.code !== 'SIG-046')
    persist()
  }

  // Maturidade (espinha): progresso por sub-etapa.
  const espinha = computed(() => ([
    { key: 'imersao', label: 'Imersão', value: state.imersaoOk ? 100 : 80, state: 'done' as const },
    { key: 'qualitativa', label: 'Qualitativa', value: state.saturacao, state: 'doing' as const },
    { key: 'quantitativa', label: 'Quantitativa', value: state.dimConf ? 100 : 90, state: 'done' as const },
    { key: 'competitivo', label: 'Competitivo', value: state.relComp.aceito ? 70 : 10, state: 'todo' as const },
    { key: 'sintese', label: 'Síntese', value: state.sinteseOk ? 100 : 70, state: 'doing' as const },
    { key: 'hipoteses', label: 'Hipóteses', value: state.rotaCurta === true ? 0 : 35, state: (state.rotaCurta === true ? 'skip' : 'todo') as 'skip' | 'todo' },
    { key: 'validacao', label: 'Validação', value: 0, state: (state.rotaCurta === true ? 'skip' : 'todo') as 'skip' | 'todo' },
    { key: 'priorizacao', label: 'Priorização', value: 0, state: (state.decisao ? 'done' : 'gate') as 'done' | 'gate' },
  ]))

  return {
    stk, premissas, lacunas, materiais, imersaoOk, roteiro, entrevistas, saturacao,
    satConf, pquant, datasets, dimConf, conc, relComp, hips, probText, sinteseOk,
    temas, rotaCurta, decisao, espinha, apiOnline, carregarTemas,
    subBadge, confirmarImersao, aprovarRoteiro, codificarEntrevista, confirmarSaturacao,
    marcarColetado, confirmarDimensionamento, aceitarRelComp, removerConcorrente,
    setProbText, confirmarSintese, tornarAlvo, removerStakeholder,
    aceitarRotaCurta, recusarRotaCurta, reabrirRotaCompleta, moverConfianca,
    decidir, desfazerDecisao,
  }
})
