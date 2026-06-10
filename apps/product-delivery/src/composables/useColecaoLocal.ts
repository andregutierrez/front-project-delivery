import { ref } from 'vue'
import { useToast } from '@andregutierrez/core-ui'
import type { ColecaoProposta, ColecaoMsg, ColecaoField } from '@/components/PdColecaoIA.vue'

/**
 * useColecaoLocal — máquina do padrão AI-first para coleções das fases F02–F10,
 * com estado local (1+ sugestões seedadas das telas). O pai liga `onAccept`/
 * `onAdd` aos comandos de domínio (ex.: aceitar US → fio). Chat propõe; humano cura.
 */
export interface ColecaoLocalOptions {
  suggestions?: ColecaoProposta[]
  fields?: ColecaoField[]
  onAccept?: (p: ColecaoProposta) => void
  onAdd?: (rec: Record<string, string>) => void
  /** Stub do agente: dado o texto, devolve uma proposta. */
  ask?: (text: string) => ColecaoProposta
}

export function useColecaoLocal(opts: ColecaoLocalOptions = {}) {
  const toast = useToast()
  const suggestions = ref<ColecaoProposta[]>(opts.suggestions ? [...opts.suggestions] : [])
  const messages = ref<ColecaoMsg[]>([])
  const sending = ref(false)
  const fields = opts.fields ?? [{ key: 't', label: 'Título', required: true }]

  function aceitar(p: ColecaoProposta) {
    suggestions.value = suggestions.value.filter(x => x.id !== p.id)
    opts.onAccept?.(p)
    toast.ai('Aceito — fonte de verdade com proveniência IA ✓.')
  }
  function descartar(p: ColecaoProposta) {
    suggestions.value = suggestions.value.filter(x => x.id !== p.id)
  }
  function aceitarTodas() {
    [...suggestions.value].forEach(aceitar)
  }
  function adicionar(rec: Record<string, string>) {
    opts.onAdd?.(rec)
    toast.success('Adicionado — proveniência humana.')
  }
  function perguntar(text: string) {
    messages.value.push({ role: 'me', text })
    sending.value = true
    window.setTimeout(() => {
      sending.value = false
      const p: ColecaoProposta = opts.ask
        ? opts.ask(text)
        : { id: 'c' + Date.now(), title: text.charAt(0).toUpperCase() + text.slice(1), sub: 'inferido do pedido', meta: 'do chat · confiança média' }
      suggestions.value.push(p)
      messages.value.push({ role: 'ai', text: 'Proposta criada — revise em Sugestões.' })
    }, 450)
  }

  return { suggestions, messages, sending, fields, aceitar, descartar, aceitarTodas, adicionar, perguntar }
}
