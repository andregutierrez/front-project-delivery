// seed.ts — estado inicial (FRESH) transposto 1:1 do protótipo aprovado.
import type {
  Sinal, Rodada, Ata, Proposta, Stakeholder, Premissa, Lacuna, Material,
  Roteiro, Entrevista, PerguntaQuant, Dataset, Concorrente, RelComp, Hipotese,
  Tema, Decisao, Iniciativa, ChatMsg, Escopo,
} from './types'

export interface AppState {
  sinais: Sinal[]
  filtro: string
  rodada: Rodada | null
  atas: Ata[]
  pend: Partial<Record<Escopo, Proposta[]>>
  stk: Stakeholder[]
  premissas: Premissa[]
  lacunas: Lacuna[]
  materiais: Material[]
  imersaoOk: boolean
  roteiro: Roteiro
  entrevistas: Entrevista[]
  saturacao: number
  satConf: boolean
  pquant: PerguntaQuant[]
  datasets: Dataset[]
  dimConf: boolean
  conc: Concorrente[]
  relComp: RelComp
  hips: Hipotese[]
  probText: string
  sinteseOk: boolean
  temas: Tema[]
  tFiltro: string
  tBusca: string
  rotaCurta: boolean | null
  decisao: Decisao | null
  iniciativa: Iniciativa | null
  chatLog: Partial<Record<Escopo, ChatMsg[]>>
}

export function fresh(): AppState {
  return {
    sinais: [
      { code: 'SIG-042', t: 'Exportação de relatórios falha sem aviso', dor: 'Gestores descobrem horas depois que o arquivo nunca chegou — retrabalho de 2–4h/semana.', pedido: '“Preciso que a exportação grande funcione, ou pelo menos me avise que falhou.”', origem: 'Espontâneo', occ: 12, estado: 'promovido', mat: 82, dim: '73% das exportações >5MB', tema: 'DOS-007' },
      { code: 'SIG-041', t: 'Painel de filtros lento no fechamento', dor: 'No fechamento mensal o painel leva >30s com filtros compostos.', pedido: '“O painel trava todo dia 30.”', origem: 'Monitorado', occ: 5, estado: 'triado', mat: 46, dim: 'sem medida' },
      { code: 'SIG-044', t: 'Exportar direto para o drive do cliente', dor: 'Gestores baixam e re-sobem manualmente o arquivo no drive do cliente.', pedido: '“Dá pra mandar direto pro SharePoint?”', origem: 'Espontâneo', occ: 1, estado: 'candidato', trend: [0, 0, 0, 1], ev: [{ f: 'Portal · gestor@cliente.com', t: '“Toda semana baixo o ZIP e subo de novo no SharePoint deles.”' }], recom: { a: 'parqueado', m: 'ocorrência única, fonte única — monitorar reincidência' } },
      { code: 'SIG-043', t: 'Lentidão no upload de evidências', dor: 'Upload de anexos >20MB falha em conexões instáveis, sem retomada.', pedido: '—', origem: 'Monitorado', occ: 2, estado: 'candidato', trend: [0, 1, 0, 1], ev: [{ f: 'Ticket #4915', t: '“caíu a rede e perdi 40min de upload”' }, { f: 'NPS detrator · mar/26', t: '“anexar evidência é sofrimento”' }], recom: { a: 'triado', m: 'duas fontes independentes; dor operável — vale acompanhar recorrência' } },
      { code: 'SIG-045', t: 'Exportação corta colunas no PDF', dor: 'PDF omite as últimas colunas em relatórios largos.', pedido: '(6 tickets)', origem: 'Monitorado', occ: 6, estado: 'candidato', dedup: 'SIG-042', sim: 78, trend: [1, 1, 2, 2], ev: [{ f: 'Ticket #4821', t: '“o PDF sai sem as colunas de valor — refaço em Excel”' }, { f: 'Ticket #4847', t: '“relatório largo = colunas sumindo”' }], recom: { a: 'mesclado', m: '78% de similaridade com SIG-042 — mesma dor-raiz (exportação não confiável)' } },
      { code: 'SIG-038', t: 'Retrabalho manual em auditoria', dor: 'Times montam planilhas paralelas para responder auditoria.', pedido: '—', origem: 'Combinado', occ: 4, estado: 'triado', mat: 51, dim: 'sem medida' },
      { code: 'SIG-031', t: 'Tema fora do trimestre', dor: '—', pedido: '—', origem: 'Monitorado', occ: 1, estado: 'parqueado', motivo: 'sem janela no Q2' },
    ],
    filtro: '',
    rodada: null,
    atas: [],
    pend: {
      stakeholders: [{ id: 'p1', t: 'Engenharia de Plataforma', b: 'Opera', sub: 'Opera o serviço de exportação e a fila', meta: 'agente pesquisador · INT-012 · confiança média' }],
      premissas: [{ id: 'p2', t: 'Auditoras aceitam atraso de até 1 dia', b: 'Baixa', sub: 'INT-013 · ouvido do usuário', meta: 'agente pesquisador' }],
    },
    stk: [
      { t: 'Gestor de Operações', b: 'Sente a dor', via: 'humano', ev: 'INT-012 · 14 tickets' },
      { t: 'Auditora Sênior (externa)', b: 'Afetado indiretamente', via: 'humano', ev: 'INT-013' },
    ],
    premissas: [
      { code: 'PF-01', t: 'O limite de falha é 5MB consistente', conf: 'Média', origem: 'QNT-004', alvo: false, testada: true },
      { code: 'PF-02', t: 'Gestores preferem notificação a barra de progresso', conf: 'Baixa', origem: 'INT-012', alvo: true, testada: false },
      { code: 'PF-03', t: 'Auditoras exigem peça única (não fracionada)', conf: 'Baixa', origem: 'reunião de ops 14/05', alvo: false, testada: false },
    ],
    lacunas: [{ code: 'GAP-01', t: 'Tamanho médio real por segmento?' }, { code: 'GAP-02', t: 'Retrabalho é crítico p/ diretoria?' }],
    materiais: [
      { o: 'Tickets de suporte', c: '14 chamados em 90 dias — “exportação travada” / “não recebi o arquivo”', conf: 'Alta' },
      { o: 'Logs de exportação', c: 'timeouts em jobs >5MB sem erro retornado ao cliente', conf: 'Alta' },
      { o: 'Thread #ops no Slack', c: 'workarounds: fracionar o relatório em 3 partes', conf: 'Média' },
      { o: 'Reunião de ops 14/05 (transcrição)', c: '“auditoras exigem peça única” — voz interna, virou PF-03', conf: 'Baixa' },
    ],
    imersaoOk: true,
    roteiro: {
      aprovado: false, v: 2, qs: [
        { q: 'Conte como foi a última vez que uma exportação não chegou.', alvo: 'GAP-01', tipo: 'lacuna' },
        { q: 'Como você acompanha se a exportação terminou?', alvo: 'PF-02', tipo: 'premissa' },
        { q: 'O que acontece se o relatório chega fracionado à auditoria?', alvo: 'PF-03', tipo: 'premissa' },
        { q: 'Quem mais é envolvido quando a exportação falha?', alvo: 'GAP-02', tipo: 'lacuna' },
      ],
    },
    entrevistas: [
      { code: 'INT-012', p: 'João Silva · Gestor de Operações', st: 'codificada', temas: ['confiança no envio', 'retrabalho'], data: '12 mai' },
      { code: 'INT-013', p: 'Maria Fernanda · Auditora Sênior', st: 'codificada', temas: ['prazo regulatório'], data: '14 mai' },
      { code: 'INT-016', p: 'Carlos Mota · Analista de Dados', st: 'capturada', temas: [], data: 'hoje' },
      { code: 'INT-014', p: 'convite enviado · Gestor de Operações', st: 'aguardando', temas: [], data: '—' },
    ],
    saturacao: 60,
    satConf: false,
    pquant: [
      { q: 'Qual % de exportações >5MB falha?', st: 'respondida', r: '73% (QNT-004)' },
      { q: 'Qual o tamanho médio por segmento?', st: 'aberta', r: null },
    ],
    datasets: [
      { code: 'QNT-004', t: 'Telemetria de exportações (90d)', st: 'coletado', n: '2.300 eventos' },
      { code: 'QNT-005', t: 'Tamanho por segmento', st: 'coletando', n: 'amostragem em curso' },
    ],
    dimConf: false,
    conc: [
      { n: 'ReportFlow', pos: 'líder enterprise', preco: '$$$', forca: 'fila assíncrona robusta', fraq: 'sem PDF custom' },
      { n: 'Exportly', pos: 'mid-market', preco: '$$', forca: 'notificações ricas', fraq: 'limite 25MB' },
      { n: 'DataShip', pos: 'self-service', preco: '$', forca: 'preço', fraq: 'sem auditoria' },
      { n: 'in-house (status quo)', pos: 'alternativa atual', preco: '—', forca: 'integrado', fraq: 'falha silenciosa' },
    ],
    relComp: { pronto: true, aceito: false },
    hips: [
      { h: 'H1 · Fila assíncrona + notificação', conf: 72, st: 'fortalecida', exp: 'protótipo com 5 gestores' },
      { h: 'H2 · Particionamento automático', conf: 41, st: 'em teste', exp: 'teste de conceito' },
      { h: 'H3 · Limite rígido + aviso prévio', conf: 18, st: 'enfraquecida', exp: 'rejeitada em entrevista' },
    ],
    probText: 'Gestores precisam exportar relatórios de até 50MB para auditorias, mas 73% das exportações >5MB falham silenciosamente — descoberta tardia, sem aviso — com risco de apontamento de auditoria.',
    sinteseOk: false,
    temas: [
      { code: 'DOS-007', t: 'Exportação de relatórios', estado: 'Drafting', sinal: 'SIG-042', upd: 'hoje', prog: 62 },
      { code: 'DOS-006', t: 'Trilha de auditoria de alterações', estado: 'Drafting', sinal: 'SIG-038+035', upd: 'há 3 dias', prog: 28 },
      { code: 'DOS-005', t: 'Filtros do painel no fechamento', estado: 'Decidido · avançou', sinal: 'SIG-039', upd: 'mai/2026', prog: 100 },
      { code: 'DOS-004', t: 'Onboarding de auditores externos', estado: 'Não avançado', sinal: 'SIG-022', upd: 'abr/2026', prog: 100 },
    ],
    tFiltro: '',
    tBusca: '',
    rotaCurta: null,
    decisao: null,
    iniciativa: null,
    chatLog: {},
  }
}
