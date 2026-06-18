// Tipos de domínio da F01 Descoberta — espelham o seed do protótipo aprovado.

export type SinalEstado =
  | 'candidato' | 'triado' | 'promovido' | 'parqueado' | 'descartado' | 'mesclado'
export type SinalOrigem = 'Espontâneo' | 'Monitorado' | 'Combinado'
export type Confianca = 'Alta' | 'Média' | 'Baixa'

export interface EvidenciaTrecho { f: string; t: string }
export interface Recomendacao { a: SinalEstado | string; m: string }

export interface Sinal {
  /** Chave técnica da API (quando o sinal veio do backend). Ausente no seed. */
  key?: string
  code: string
  t: string
  dor: string
  pedido: string
  origem: SinalOrigem
  occ: number
  estado: SinalEstado
  mat?: number
  dim?: string
  tema?: string
  trend?: number[]
  ev?: EvidenciaTrecho[]
  recom?: Recomendacao
  dedup?: string
  sim?: number
  motivo?: string
}

export interface RodadaDecisao { code: string; acao: SinalEstado | string; m?: string }
export interface Rodada { fila: string[]; i: number; dec: RodadaDecisao[] }
export interface Ata { q: string; itens: RodadaDecisao[] }

export interface Proposta {
  id: string
  t: string
  b?: string
  sub?: string
  meta: string
}

export interface Stakeholder { t: string; b: string; via: 'humano' | 'ia'; ev?: string }
export interface Premissa {
  code: string; t: string; conf: Confianca; origem: string; alvo: boolean; testada: boolean
}
export interface Lacuna { code: string; t: string }
export interface Material { o: string; c: string; conf: Confianca }

export interface RoteiroPergunta { q: string; alvo: string; tipo: 'lacuna' | 'premissa' }
export interface Roteiro { aprovado: boolean; v: number; qs: RoteiroPergunta[] }

export type EntrevistaStatus = 'codificada' | 'capturada' | 'aguardando'
export interface Entrevista { code: string; p: string; st: EntrevistaStatus; temas: string[]; data: string }

export interface PerguntaQuant { q: string; st: 'respondida' | 'aberta'; r: string | null }
export interface Dataset { code: string; t: string; st: 'coletado' | 'coletando'; n: string }

export interface Concorrente { n: string; pos: string; preco: string; forca: string; fraq: string }
export interface RelComp { pronto: boolean; aceito: boolean }

export type HipStatus = 'fortalecida' | 'em teste' | 'enfraquecida' | 'refutada'
export interface Hipotese { h: string; conf: number; st: HipStatus; exp: string }

export interface Tema {
  code: string; t: string; estado: string; sinal: string; upd: string; prog: number
}

export interface Decisao { tipo: 'avançar' | 'parcial' | 'não avançar'; rc: boolean }
export interface Iniciativa { code: string }

export interface ChatMsg { r: 'ai' | 'me'; t: string }

/** Escopos de coleção AI-first (chat/sugestões por seção). */
export type Escopo =
  | 'sinais' | 'stakeholders' | 'premissas' | 'roteiro' | 'entrevistas'
  | 'pquant' | 'datasets' | 'conc' | 'material' | 'hips'

/** Sub-etapas do tema (query ?etapa=). */
export type Etapa =
  | 'geral' | 'imersao' | 'qualitativa' | 'quantitativa' | 'competitivo' | 'sintese' | 'hipoteses'
