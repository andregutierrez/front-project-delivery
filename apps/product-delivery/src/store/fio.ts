// FIO DA INICIATIVA — store central cross-fase (INIT-001 / SPEC-001 / ARQ-001 / PR #187).
// Estado reativo único, persistido em localStorage ('pd-fases-v1'), seedado com os
// estados das telas aprovadas. Cada fase lê/escreve flags daqui; os gates travam/
// destravam de verdade e os efeitos cruzam fases (ex.: decidir ADR-007 → T-13).
import { defineStore } from 'pinia'
import { computed, reactive } from 'vue'

// ───────── tipos ─────────
export interface LedgerEntry { code: string; title: string; who: string; date: string; tone?: 'ok' | 'neutral' }
export type Prov = 'humano' | 'ia'

export interface US { code: string; t: string; ca?: string; estado: 'Aceita' | 'Em revisão' | 'Nova'; prio: 'Must' | 'Should' | 'Could'; via: Prov }
export interface NFR { code: string; t: string; cat: 'Desempenho' | 'Privacidade'; mand: boolean }
export interface QR { code: string; t: string; sub: string; estado: 'Aberta' | 'Em decisão' | 'Mitigado' | 'Resolvida'; bloqueante?: boolean }
export interface Signoff { nome: string; papel: 'PM' | 'TL' | 'Designer'; assinou: boolean; data?: string }

export interface ADR { code: string; t: string; sub: string; estado: 'Em decisão' | 'Decidido'; via: Prov }
export interface Componente { code: string; nome: string; tipo: string; sub: string; estado: 'ok' | 'pendente' }

export interface Frente { code: string; t: string; sub: string; estado: 'Pronto' | 'Em curso' | 'conflito' }

export type TaskEstado = 'fila' | 'curso' | 'validacao' | 'concluida' | 'bloqueada'
export interface Task { code: string; comp: string; t: string; pronto: string; estado: TaskEstado; construtor: string; validador: string; bloqueioAdr?: string }

export type AchadoEstado = 'aberto' | 'corrigido' | 'sanado'
export interface Achado { code: string; t: string; sev: 'bloqueante' | 'maior' | 'menor'; frente: string; estado: AchadoEstado; corrigir?: string }

export type FitnessEstado = 'ok' | 'pendente' | 'agendada'
export interface Fitness { code: string; t: string; sub: string; estado: FitnessEstado; valor?: string }

export interface Identidade { nome: string; papel: string; vinculo: string }

export interface FioState {
  // F02 · SPEC-001
  specVersao: string
  specCongelada: boolean
  us: US[]
  nfr: NFR[]
  qr: QR[]
  signoffs: Signoff[]
  ledger: LedgerEntry[]
  ledgerSeq: number
  // F03 · ARQ-001
  baselineOk: boolean
  adr007Opcao: 'A' | 'B' | null
  adrs: ADR[]
  componentes: Componente[]
  adrLedger: LedgerEntry[]
  // F04 · Design
  conciliacao0304: number
  wcagOk: boolean
  handoffDesignOk: boolean
  frentes: Frente[]
  // F05 · Plano
  tasks: Task[]
  prAberto: boolean
  prNumero: string
  debito: LedgerEntry[]
  desvios: LedgerEntry[]
  // F06 · Review
  achados: Achado[]
  passe2: boolean
  veredito: 'aprovado' | 'ressalvas' | 'reprovado' | null
  entregaRevisada: boolean
  // F07–F10
  fitness: Fitness[]
  retro: LedgerEntry[]
  // Admin
  identidades: Identidade[]
}

const STORAGE_KEY = 'pd-fases-v1'

function fresh(): FioState {
  return {
    specVersao: 'v0.8',
    specCongelada: false,
    us: [
      { code: 'US-01', t: 'Exportar relatórios <10MB instantaneamente', ca: 'download inicia em ≤2s · sem fila', estado: 'Aceita', prio: 'Must', via: 'humano' },
      { code: 'US-02', t: 'Notificação quando exportação >5MB terminar', ca: 'derivada da síntese (INT-012/13) · canal em Q-05', estado: 'Em revisão', prio: 'Should', via: 'ia' },
      { code: 'US-03', t: 'Ver progresso da exportação em tempo real', estado: 'Nova', prio: 'Could', via: 'humano' },
    ],
    nfr: [
      { code: 'NFR-01', t: 'P95 ≤ 2s para exportações síncronas', cat: 'Desempenho', mand: true },
      { code: 'NFR-02', t: 'LGPD: logs anonimizados após 90 dias', cat: 'Privacidade', mand: true },
    ],
    qr: [
      { code: 'Q-07', t: 'Timeout máximo para fila assíncrona?', sub: 'Bloqueante · João Melo (TL)', estado: 'Aberta', bloqueante: true },
      { code: 'Q-05', t: 'Canal de notificação: e-mail vs in-app?', sub: 'Ana Costa · decisão registrada no ledger', estado: 'Em decisão' },
      { code: 'R-02', t: 'Custo de armazenamento S3 sem limite', sub: 'mitigação: limite 50MB + TTL 7 dias', estado: 'Mitigado' },
    ],
    signoffs: [
      { nome: 'Ana Costa', papel: 'PM', assinou: true, data: '06 jun' },
      { nome: 'João Melo', papel: 'TL', assinou: false },
      { nome: 'Lucas Silva', papel: 'Designer', assinou: false },
    ],
    ledger: [
      { code: 'LED-019', title: 'Q-05 decidida: notificação por e-mail no MVP', who: 'Ana Costa', date: '06 jun', tone: 'ok' },
      { code: 'LED-018', title: 'R-02 mitigado: limite 50MB + TTL 7 dias', who: 'João Melo', date: '05 jun', tone: 'ok' },
      { code: 'LED-015', title: 'SPEC-001 criada a partir de DOS-007', who: 'sistema', date: '02 jun', tone: 'neutral' },
    ],
    ledgerSeq: 19,
    baselineOk: false,
    adr007Opcao: null,
    adrs: [
      { code: 'ADR-007', t: 'Fila assíncrona: SQS vs worker interno', sub: '2 opções · trade-off custo × operação · proposto pelo agente', estado: 'Em decisão', via: 'ia' },
      { code: 'ADR-006', t: 'Armazenamento dos PDFs: S3 + TTL 7 dias', sub: 'decide R-02 da spec · limite 50MB', estado: 'Decidido', via: 'humano' },
      { code: 'ADR-005', t: 'Notificação: e-mail transacional no MVP', sub: 'deriva de Q-05 (ledger LED-019)', estado: 'Decidido', via: 'humano' },
    ],
    componentes: [
      { code: 'C1', nome: 'export-api', tipo: 'API', sub: 'recebe pedido, valida, enfileira · contrato OpenAPI v1 pendente', estado: 'pendente' },
      { code: 'C2', nome: 'export-worker', tipo: 'Worker', sub: 'gera PDF, publica progresso · depende de ADR-007', estado: 'ok' },
      { code: 'C3', nome: 'notify-svc', tipo: 'Sched', sub: 'e-mail ao concluir (ADR-005)', estado: 'ok' },
      { code: 'C4', nome: 'files-store', tipo: 'DB', sub: 'S3 + TTL (ADR-006) · NFR-02 LGPD mapeado', estado: 'ok' },
    ],
    adrLedger: [
      { code: 'ADR-006', title: 'S3 + TTL 7 dias', who: 'TL', date: '05 jun', tone: 'ok' },
      { code: 'ADR-005', title: 'E-mail transacional no MVP', who: 'TL', date: '05 jun', tone: 'ok' },
    ],
    conciliacao0304: 1,
    wcagOk: true,
    handoffDesignOk: false,
    frentes: [
      { code: '01', t: 'Mockups — fluxo de exportação', sub: '3 telas · estados: progresso, concluído, falha com reenvio', estado: 'Pronto' },
      { code: '02', t: 'Componentes Vue (core-ui)', sub: 'CoreProgress + CoreCallout reusados · 1 componente novo proposto', estado: 'Em curso' },
      { code: '03', t: 'Tokens', sub: 'sem token novo — paleta CORE cobre', estado: 'Pronto' },
      { code: '04', t: 'Fluxos', sub: 'conciliação 03‖04: 1 conflito com a arquitetura (tempo-real × polling)', estado: 'conflito' },
      { code: '05', t: 'UX copy', sub: 'mensagens de falha/sucesso · revisão da T-14 aplicada', estado: 'Pronto' },
    ],
    tasks: [
      { code: 'T-12', comp: 'C1 · export-api', t: 'POST /exports — validação + enfileira', pronto: 'CA US-01 · contrato OpenAPI v1', estado: 'concluida', construtor: 'Marina', validador: 'Pedro' },
      { code: 'T-15', comp: 'C1 · export-api', t: 'GET /exports/:id — status + progresso', pronto: 'CA US-03', estado: 'curso', construtor: 'Marina', validador: 'Pedro' },
      { code: 'T-16', comp: 'C1 · export-api', t: 'Rate limit por perfil', pronto: 'NFR-01 · aguarda T-15', estado: 'fila', construtor: 'Marina', validador: 'Pedro' },
      { code: 'T-13', comp: 'C2 · export-worker', t: 'Processamento da fila', pronto: 'depende da decisão do ADR-007 (SQS × worker)', estado: 'bloqueada', construtor: 'Marina', validador: 'Pedro', bloqueioAdr: 'ADR-007' },
      { code: 'T-17', comp: 'C2 · export-worker', t: 'Geração do PDF + progresso', pronto: 'CA US-02/03', estado: 'concluida', construtor: 'Marina', validador: 'Pedro' },
    ],
    prAberto: false,
    prNumero: '#187',
    debito: [],
    desvios: [],
    achados: [
      { code: 'A-1', t: 'T-13 retry inline em vez de fila — desvio do ADR-007', sev: 'bloqueante', frente: 'conformidade & histórico', estado: 'aberto' },
      { code: 'A-2', t: 'notify-svc: copy do template fora do UX writing', sev: 'menor', frente: 'manutenibilidade', estado: 'aberto' },
      { code: 'A-3', t: 'export-api: faltam testes de borda no rate limit', sev: 'maior', frente: 'correção & cobertura', estado: 'aberto' },
    ],
    passe2: false,
    veredito: null,
    entregaRevisada: false,
    fitness: [
      { code: 'ff-p95', t: 'P95 exportação síncrona ≤ 2s', sub: '← NFR-01 · roda no passe 2 do review e no deploy', estado: 'ok', valor: '1.4s' },
      { code: 'ff-ttl', t: 'Nenhum PDF além de 7 dias no bucket', sub: '← ADR-006', estado: 'ok', valor: 'ok' },
      { code: 'ff-queue', t: 'Fila sem retry inline', sub: '← ADR-007 · pendente da decisão', estado: 'pendente' },
      { code: 'ff-lgpd', t: 'Logs anonimizados após 90 dias', sub: '← NFR-02', estado: 'agendada' },
    ],
    retro: [],
    identidades: [
      { nome: 'Ana Costa', papel: 'PM', vinculo: 'sso ✓' },
      { nome: 'João Melo', papel: 'TL', vinculo: 'sso ✓' },
      { nome: 'Marina Reis', papel: 'Dev', vinculo: 'sso ✓' },
      { nome: 'gestor@cliente.com', papel: 'Externo', vinculo: 'convite pendente' },
    ],
  }
}

function load(): FioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Partial<FioState>
      if (saved && Array.isArray(saved.us)) return { ...fresh(), ...saved }
    }
  } catch { /* corrompido → seed */ }
  return fresh()
}

const fio = reactive<FioState>(load())

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fio)) } catch { /* noop */ }
}

export function resetFases() {
  Object.assign(fio, fresh())
  persist()
}

export const useFioStore = defineStore('fio', () => {
  // ── derivados / gates ──
  const q07 = computed(() => fio.qr.find(x => x.code === 'Q-07'))
  const q07Resolvida = computed(() => q07.value?.estado === 'Resolvida')
  const signoffsCount = computed(() => fio.signoffs.filter(s => s.assinou).length)
  const congelarPronto = computed(() => q07Resolvida.value && signoffsCount.value === 3)

  const adr007 = computed(() => fio.adrs.find(a => a.code === 'ADR-007'))
  const adr007Decidido = computed(() => adr007.value?.estado === 'Decidido')
  const contratoC1Ok = computed(() => fio.componentes.find(c => c.code === 'C1')?.estado === 'ok')
  const baselinePronto = computed(() => fio.specCongelada && adr007Decidido.value && contratoC1Ok.value)

  const handoffPronto = computed(() => fio.conciliacao0304 === 0 && fio.wcagOk)

  const tasksVisiveis = computed(() => fio.tasks)
  const todasAceitas = computed(() => fio.tasks.every(t => t.estado === 'concluida'))
  const prPronto = computed(() => fio.baselineOk && todasAceitas.value && fio.debito.length === 0)

  const achadosBloqueantesAbertos = computed(() =>
    fio.achados.filter(a => a.sev === 'bloqueante' && a.estado !== 'sanado').length)
  const passe1Completo = computed(() => fio.achados.every(a => a.estado !== 'aberto'))
  const vereditoPronto = computed(() => achadosBloqueantesAbertos.value === 0)

  // bloqueantes vivos (Portfolio) — derivados dos stores reais
  const bloqueantes = computed(() => {
    const out: { code: string; t: string; dono: string; idade: string; tipo: 'bloqueante' | 'gate'; rota: string }[] = []
    if (!q07Resolvida.value) out.push({ code: 'Q-07', t: 'Q-07 aberta trava congelamento da SPEC-001', dono: 'João Melo (TL)', idade: 'há 4 dias', tipo: 'bloqueante', rota: '/specs/SPEC-001' })
    if (!adr007Decidido.value) out.push({ code: 'ADR-007', t: 'ADR-007 sem decisão trava T-13 (INIT-001)', dono: 'João Melo (TL)', idade: 'há 2 dias', tipo: 'bloqueante', rota: '/arquitetura/ARQ-001' })
    if (fio.conciliacao0304 > 0) out.push({ code: '03‖04', t: 'Conciliação 03‖04 (tempo-real × polling) em aberto', dono: 'TL + Designer', idade: 'há 1 dia', tipo: 'gate', rota: '/design-spec' })
    return out
  })

  // ── ações F02 ──
  function nextLed(): string { fio.ledgerSeq += 1; return 'LED-0' + fio.ledgerSeq }
  function resolverQ07(decisao: string, racional: string) {
    if (!q07.value) return
    q07.value.estado = 'Resolvida'
    q07.value.sub = 'resolvida: ' + decisao
    fio.ledger.unshift({ code: nextLed(), title: 'Q-07 resolvida: ' + decisao, who: 'João Melo · ' + racional.slice(0, 40), date: 'hoje', tone: 'ok' })
    persist()
  }
  function assinar(papel: Signoff['papel']) {
    const s = fio.signoffs.find(x => x.papel === papel)
    if (s) { s.assinou = true; s.data = 'hoje'; persist() }
  }
  function congelarSpec() {
    if (!congelarPronto.value) return
    fio.specCongelada = true
    fio.specVersao = 'v1.0'
    fio.ledger.unshift({ code: nextLed(), title: 'SPEC-001 congelada v1.0 — baseline aplicada', who: 'sistema', date: 'hoje', tone: 'ok' })
    persist()
  }

  // ── ações F03 ──
  function decidirAdr007(opcao: 'A' | 'B', racional: string) {
    const a = adr007.value
    if (!a) return
    a.estado = 'Decidido'
    a.via = 'humano'
    a.sub = (opcao === 'A' ? 'SQS (custo, resiliência)' : 'worker interno (simplicidade)') + ' — ' + racional.slice(0, 50)
    fio.adr007Opcao = opcao
    fio.adrLedger.unshift({ code: 'ADR-007', title: 'Fila assíncrona: ' + (opcao === 'A' ? 'SQS' : 'worker interno'), who: 'TL', date: 'hoje', tone: 'ok' })
    // FIO: destrava T-13 e a fitness ff-queue
    const t13 = fio.tasks.find(t => t.code === 'T-13')
    if (t13 && t13.estado === 'bloqueada') { t13.estado = 'fila'; delete t13.bloqueioAdr; t13.pronto = 'fila assíncrona conforme ADR-007' }
    const ff = fio.fitness.find(f => f.code === 'ff-queue')
    if (ff) { ff.estado = 'ok'; ff.valor = 'ok'; ff.sub = '← ADR-007 · decidido' }
    persist()
  }
  function definirContratoC1(nome: string, versao: string) {
    const c = fio.componentes.find(x => x.code === 'C1')
    if (c) { c.estado = 'ok'; c.sub = 'contrato ' + nome + ' ' + versao + ' definido'; persist() }
  }
  function baselinizar() {
    if (!baselinePronto.value) return
    fio.baselineOk = true
    fio.adrLedger.unshift({ code: 'ARQ-001', title: 'Arquitetura baselinizada v1.0', who: 'TL', date: 'hoje', tone: 'ok' })
    persist()
  }

  // ── ações F04 ──
  function acordarConciliacao(decisao: string, racional: string) {
    fio.conciliacao0304 = 0
    const f04 = fio.frentes.find(f => f.code === '04')
    if (f04) { f04.estado = 'Pronto'; f04.sub = 'conciliação 03‖04 acordada: ' + decisao }
    fio.adrLedger.unshift({ code: nextLed(), title: 'Conciliação 03‖04 acordada: ' + decisao, who: 'TL + Designer · ' + racional.slice(0, 30), date: 'hoje', tone: 'ok' })
    persist()
  }
  function handoffDesign() {
    if (!handoffPronto.value) return
    fio.handoffDesignOk = true
    persist()
  }

  // ── ações F05 ──
  function iniciarTask(code: string) {
    const t = fio.tasks.find(x => x.code === code)
    if (t && t.estado === 'fila') { t.estado = 'curso'; persist() }
  }
  function enviarValidacao(code: string) {
    const t = fio.tasks.find(x => x.code === code)
    if (t && t.estado === 'curso') { t.estado = 'validacao'; persist() }
  }
  function aceitarTask(code: string) {
    const t = fio.tasks.find(x => x.code === code)
    if (t && t.estado === 'validacao') { t.estado = 'concluida'; persist() }
  }
  function abrirPR() {
    if (!prPronto.value) return
    fio.prAberto = true
    persist()
  }

  // ── ações F06 ──
  function corrigirAchado(code: string, correcao: string) {
    const a = fio.achados.find(x => x.code === code)
    if (a && a.estado === 'aberto') { a.estado = 'corrigido'; a.corrigir = correcao; persist() }
  }
  function reconferirAchado(code: string, sanado: boolean) {
    const a = fio.achados.find(x => x.code === code)
    if (a && a.estado === 'corrigido') { a.estado = sanado ? 'sanado' : 'aberto'; persist() }
  }
  function rodarPasse2() { if (passe1Completo.value) { fio.passe2 = true; persist() } }
  function darVeredito(v: 'aprovado' | 'ressalvas' | 'reprovado') {
    if ((v === 'aprovado' || v === 'ressalvas') && !vereditoPronto.value) return
    fio.veredito = v
    if (v === 'aprovado' || v === 'ressalvas') fio.entregaRevisada = true
    persist()
  }

  // ── ações F07–F10 ──
  function rodarFitness(code: string) {
    const f = fio.fitness.find(x => x.code === code)
    if (f && f.estado !== 'pendente') { f.estado = 'ok'; if (!f.valor) f.valor = 'ok'; persist() }
  }
  function registrarRetro(aprendizado: string) {
    fio.retro.unshift({ code: nextLed(), title: aprendizado, who: 'equipe', date: 'hoje', tone: 'neutral' })
    persist()
  }

  // ── Admin ──
  function convidar(nome: string, papel: string) {
    fio.identidades.push({ nome, papel, vinculo: 'convite pendente' })
    persist()
  }

  return {
    fio,
    q07, q07Resolvida, signoffsCount, congelarPronto,
    adr007, adr007Decidido, contratoC1Ok, baselinePronto,
    handoffPronto, todasAceitas, prPronto, tasksVisiveis,
    achadosBloqueantesAbertos, passe1Completo, vereditoPronto, bloqueantes,
    resolverQ07, assinar, congelarSpec,
    decidirAdr007, definirContratoC1, baselinizar,
    acordarConciliacao, handoffDesign,
    iniciarTask, enviarValidacao, aceitarTask, abrirPR,
    corrigirAchado, reconferirAchado, rodarPasse2, darVeredito,
    rodarFitness, registrarRetro, convidar,
  }
})
