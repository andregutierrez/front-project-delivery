import { ref, type Ref } from 'vue'
import type { ColecaoProposta, ColecaoMsg } from '@/components/PdColecaoIA.vue'

/**
 * useColecaoIA — máquina de estado do padrão "coleção AI-first".
 * Mantém a lista confirmada (fonte de verdade) + a fila de propostas + o chat.
 * Os callbacks (onAdd/onAccept/onRemove/ask) é onde você liga aos comandos de
 * domínio e ao agente real. Sem callback, opera só em estado local (otimista).
 */
export interface ColecaoIAOptions<T> {
  initial?: T[]
  pendentes?: ColecaoProposta[]
  fromProposta: (p: ColecaoProposta) => T
  fromForm: (rec: Record<string, string>) => T
  /** Stub do agente: dado o texto do chat, devolve uma proposta. Troque por chamada real. */
  ask?: (text: string) => ColecaoProposta
  onAdd?: (item: T, rec: Record<string, string>) => void
  onAccept?: (item: T, p: ColecaoProposta) => void
  onRemove?: (item: T) => void
}

export function useColecaoIA<T>(opts: ColecaoIAOptions<T>) {
  const confirmados = ref<T[]>(opts.initial ? [...opts.initial] : []) as Ref<T[]>
  const pendentes = ref<ColecaoProposta[]>(opts.pendentes ? [...opts.pendentes] : [])
  const msgs = ref<ColecaoMsg[]>([])
  const sending = ref(false)

  function aceitar(p: ColecaoProposta) {
    const item = opts.fromProposta(p)
    confirmados.value.push(item)
    pendentes.value = pendentes.value.filter(x => x.id !== p.id)
    opts.onAccept?.(item, p)
  }
  function descartar(p: ColecaoProposta) {
    pendentes.value = pendentes.value.filter(x => x.id !== p.id)
  }
  function aceitarTodas() {
    [...pendentes.value].forEach(aceitar)
  }
  function adicionar(rec: Record<string, string>) {
    const item = opts.fromForm(rec)
    confirmados.value.push(item)
    opts.onAdd?.(item, rec)
  }
  function remover(item: T) {
    confirmados.value = confirmados.value.filter(x => x !== item)
    opts.onRemove?.(item)
  }
  function perguntar(text: string) {
    msgs.value.push({ role: 'me', text })
    sending.value = true
    // TODO: substituir o stub por chamada ao agente (ex.: POST /research/agents/propose)
    window.setTimeout(() => {
      sending.value = false
      const p = opts.ask ? opts.ask(text) : { id: crypto.randomUUID(), title: text, meta: 'do chat' }
      pendentes.value.push(p)
      msgs.value.push({ role: 'ai', text: `Proposta criada: ${p.title}. Revise em Sugestões.` })
    }, 700)
  }

  return { confirmados, pendentes, msgs, sending, aceitar, descartar, aceitarTodas, adicionar, remover, perguntar }
}
