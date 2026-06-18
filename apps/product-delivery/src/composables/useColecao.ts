import { computed, ref } from 'vue'
import { useToast } from '@andregutierrez/core-ui'
import { state, persist } from '@/store/state'
import type { Escopo, Proposta } from '@/types'
import type { ColecaoProposta, ColecaoField, ColecaoMsg, ColecaoTone } from '@/components/PdColecaoIA.vue'

// Campos do formulário manual por escopo (espelha FORMS do protótipo).
const FIELDS: Record<Escopo, ColecaoField[]> = {
  sinais: [{ key: 't', label: 'Título', required: true }, { key: 'p', label: 'Pedido literal' }, { key: 'd', label: 'Dor', type: 'textarea' }],
  stakeholders: [{ key: 't', label: 'Ator / papel', required: true }, { key: 'b', label: 'Envolvimento' }],
  premissas: [{ key: 't', label: 'Afirmação', required: true }, { key: 'o', label: 'Origem' }],
  roteiro: [{ key: 'q', label: 'Pergunta aberta (não-sugestiva)', type: 'textarea', required: true }, { key: 'a', label: 'Alvo (GAP-xx / PF-xx)' }],
  entrevistas: [{ key: 'p', label: 'Participante / perfil', required: true }, { key: 'd', label: 'Data' }],
  pquant: [{ key: 'q', label: 'Pergunta mensurável', required: true }],
  datasets: [{ key: 't', label: 'Título do dataset', required: true }, { key: 'n', label: 'Observação' }],
  conc: [{ key: 'n', label: 'Nome do concorrente', required: true }, { key: 'p', label: 'Posicionamento' }],
  material: [{ key: 'o', label: 'Origem (ex.: transcrição de reunião 12/06)', required: true }, { key: 'c', label: 'Conteúdo / trecho', type: 'textarea' }],
  hips: [{ key: 'h', label: 'Hipótese (testável)', required: true }],
}

// Texto do popover "Sobre" por escopo.
export const INFO: Record<Escopo, string> = {
  sinais: 'Backlog único e permanente da F01: duas portas (scanner + captador), dedup compartilhado. candidato → triado/descartado/mesclado/parqueado → promovido.',
  premissas: 'Evidência fraca = quente (âmbar) até testar. Virar premissa-alvo injeta no roteiro da Qualitativa.',
  stakeholders: 'Lista = confirmados (fonte de verdade). Propostas da IA pendem até sua curadoria.',
  material: 'Docs, tickets, threads, logs, planilhas e transcrições de reuniões.',
  roteiro: 'Perguntas abertas, não-sugestivas. Cada uma mira uma lacuna-alvo ou premissa-alvo.',
  entrevistas: 'Conduzidas pelo entrevistador-de-usuarios ou importadas já transcritas.',
  pquant: 'Traduzem padrões qualitativos em medidas.',
  datasets: 'Telemetria, exports e planilhas que sustentam o dimensionamento.',
  conc: 'Inclui o status quo. Você valida quem é concorrente real.',
  hips: 'Diversidade real, não variações da primeira plausível (aferir-diversidade ≥3).',
}

function toProposta(p: Proposta): ColecaoProposta {
  return { id: p.id, title: p.t, badge: p.b, badgeTone: 'neutral' as ColecaoTone, sub: p.sub, meta: p.meta }
}

function rand40() { return Math.floor(Math.random() * 40) }

// Aplica uma proposta aceita à fonte de verdade (espelha dwOk do protótipo).
function applyAccept(scope: Escopo, p: Proposta) {
  switch (scope) {
    case 'stakeholders': state.stk.push({ t: p.t, b: p.b || 'Opera', via: 'ia' }); break
    case 'premissas': state.premissas.push({ code: 'PF-0' + (state.premissas.length + 1), t: p.t, conf: 'Baixa', origem: p.meta, alvo: false, testada: false }); break
    case 'sinais': state.sinais.unshift({ code: 'SIG-0' + (47 + rand40()), t: p.t, dor: p.sub || '—', pedido: '—', origem: 'Combinado', occ: 1, estado: 'candidato' }); break
    case 'roteiro': state.roteiro.qs.push({ q: p.t, alvo: '—', tipo: 'lacuna' }); break
    case 'entrevistas': state.entrevistas.push({ code: 'INT-0' + (17 + state.entrevistas.length), p: p.t, st: 'aguardando', temas: [], data: '—' }); break
    case 'pquant': state.pquant.push({ q: p.t, st: 'aberta', r: null }); break
    case 'datasets': state.datasets.push({ code: 'QNT-00' + (6 + state.datasets.length), t: p.t, st: 'coletando', n: 'proposto pela IA' }); break
    case 'conc': state.conc.push({ n: p.t, pos: p.sub || '—', preco: '—', forca: '—', fraq: '—' }); break
    case 'material': state.materiais.push({ o: p.t, c: p.sub || '—', conf: 'Média' }); break
    case 'hips': state.hips.push({ h: p.t, conf: 30, st: 'em teste', exp: '—' }); break
  }
}

// Aplica uma adição manual à fonte de verdade (espelha dwAdd do protótipo).
function applyAdd(scope: Escopo, rec: Record<string, string>) {
  const v = (FIELDS[scope] || []).map(f => (rec[f.key] ?? '').trim())
  switch (scope) {
    case 'stakeholders': state.stk.push({ t: v[0]!, b: v[1] || 'Opera', via: 'humano' }); break
    case 'premissas': state.premissas.push({ code: 'PF-0' + (state.premissas.length + 1), t: v[0]!, conf: 'Média', origem: v[1] || 'manual', alvo: false, testada: false }); break
    case 'sinais': state.sinais.unshift({ code: 'SIG-0' + (47 + rand40()), t: v[0]!, pedido: v[1] || '—', dor: v[2] || '—', origem: 'Espontâneo', occ: 1, estado: 'candidato' }); break
    case 'roteiro': state.roteiro.qs.push({ q: v[0]!, alvo: v[1] || '—', tipo: /^PF/i.test(v[1] || '') ? 'premissa' : 'lacuna' }); break
    case 'entrevistas': state.entrevistas.push({ code: 'INT-0' + (17 + state.entrevistas.length), p: v[0]!, st: 'capturada', temas: [], data: v[1] || '—' }); break
    case 'pquant': state.pquant.push({ q: v[0]!, st: 'aberta', r: null }); break
    case 'datasets': state.datasets.push({ code: 'QNT-00' + (6 + state.datasets.length), t: v[0]!, st: 'coletado', n: v[1] || 'upload manual' }); break
    case 'conc': state.conc.push({ n: v[0]!, pos: v[1] || '—', preco: '—', forca: '—', fraq: '—' }); break
    case 'material': state.materiais.push({ o: v[0]!, c: v[1] || '—', conf: /reuni/i.test(v[0]!) ? 'Baixa' : 'Média' }); break
    case 'hips': state.hips.push({ h: v[0]!, conf: 30, st: 'em teste', exp: '—' }); break
  }
}

/**
 * useColecao — liga o padrão AI-first (PdColecaoIA) ao estado global por escopo.
 * Lista confirmada vive nas stores; aqui ficam as propostas pendentes, o chat e
 * as ações de curadoria (aceitar/descartar/adicionar/perguntar).
 */
export function useColecao(scope: Escopo) {
  const toast = useToast()
  const sending = ref(false)

  const suggestions = computed<ColecaoProposta[]>(() => (state.pend[scope] ?? []).map(toProposta))
  const messages = computed<ColecaoMsg[]>(() => (state.chatLog[scope] ?? []).map(m => ({ role: m.r, text: m.t })))
  const fields = FIELDS[scope]

  function pend(): Proposta[] { return (state.pend[scope] ??= []) }

  function aceitar(cp: ColecaoProposta) {
    const list = pend()
    const p = list.find(x => x.id === cp.id)
    if (!p) return
    state.pend[scope] = list.filter(x => x.id !== cp.id)
    applyAccept(scope, p)
    persist()
    toast.ai('Aceito — fonte de verdade com proveniência IA ✓.')
  }
  function descartar(cp: ColecaoProposta) {
    state.pend[scope] = pend().filter(x => x.id !== cp.id)
    persist()
  }
  function aceitarTodas() {
    [...pend()].forEach(p => aceitar(toProposta(p)))
  }
  function adicionar(rec: Record<string, string>) {
    applyAdd(scope, rec)
    persist()
    toast.success('Adicionado — proveniência humana.')
  }
  function perguntar(text: string) {
    const log = (state.chatLog[scope] ??= [])
    log.push({ r: 'me', t: text })
    persist()
    sending.value = true
    window.setTimeout(() => {
      sending.value = false
      pend().push({
        id: 'c' + Date.now(),
        t: text.charAt(0).toUpperCase() + text.slice(1),
        b: scope === 'stakeholders' ? (/decid/i.test(text) ? 'Decide' : /oper/i.test(text) ? 'Opera' : 'Sente a dor') : '',
        sub: 'inferido do pedido',
        meta: 'do chat · confiança média',
      })
      log.push({ r: 'ai', t: 'Proposta criada — revise em Sugestões.' })
      persist()
    }, 450)
  }

  return { suggestions, messages, fields, sending, info: INFO[scope], aceitar, descartar, aceitarTodas, adicionar, perguntar }
}
