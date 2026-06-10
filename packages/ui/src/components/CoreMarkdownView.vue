<script setup lang="ts">
/**
 * CoreMarkdownView — renderer markdown com awareness de refs `[[E1]]/[[D1]]/[[A1]]`.
 *
 * Usa `markdown-it@14` com uma inline rule custom: ao encontrar
 * `\[\[([EDA])(\d+)\]\]`, emite um token `core_ref` que vira `<a class="core-md-ref">`
 * com `data-kind`/`data-id`. O click é delegado e mapeado para o emit `ref-click`.
 *
 * Estados visuais:
 *   - `ok`       — id existe nos `refs`. Cor por tipo (lilás IA para E/D, cinza-fundo para A).
 *   - `removed`  — id foi citado mas não existe nos pools recebidos (D/A apagados).
 *   - `pending`  — apenas para `E*` quando o pool `evidence` está vazio (Fatia 4
 *                  ainda não popula evidências).
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import MarkdownIt from 'markdown-it'

export type RefKind = 'E' | 'D' | 'A'

export interface RefEntry {
  id: string      // ex.: "D1"
  label?: string  // título/filename para tooltip
}

export interface RefPools {
  evidence?: RefEntry[]
  subdoc?: RefEntry[]
  attachment?: RefEntry[]
}

export interface RefClickPayload {
  kind: RefKind
  id: string
  removed: boolean
  pending: boolean
}

const props = withDefaults(defineProps<{
  /** Markdown bruto a renderizar. */
  body: string
  /** Pools de refs disponíveis. */
  refs?: RefPools
  /** Quando true, qualquer `E*` é considerado pending (pool ainda não povoado). */
  evidencePending?: boolean
}>(), {
  refs: () => ({}),
  evidencePending: false,
})

const emit = defineEmits<{
  'ref-click': [payload: RefClickPayload]
}>()

// ---- markdown-it setup -----------------------------------------------------

const md = new MarkdownIt({ html: false, linkify: true, breaks: false })

// Registra a inline rule de refs.
md.inline.ruler.before('escape', 'core_ref', (state, silent) => {
  if (state.src.charCodeAt(state.pos) !== 0x5B /* [ */) return false
  if (state.src.charCodeAt(state.pos + 1) !== 0x5B /* [ */) return false
  const match = /^\[\[([EDA])(\d+)\]\]/.exec(state.src.slice(state.pos))
  if (!match) return false
  if (!silent) {
    const token = state.push('core_ref', '', 0)
    token.meta = { kind: match[1], num: match[2] }
    token.content = match[0]
  }
  state.pos += match[0].length
  return true
})

md.renderer.rules['core_ref'] = (tokens, idx) => {
  const t = tokens[idx]!
  const meta = (t.meta ?? {}) as { kind?: string; num?: string }
  const kind = meta.kind ?? 'E'
  const id = `${kind}${meta.num ?? ''}`
  // O lookup real é feito no DOM via dataset; aqui só geramos o anchor.
  return `<a href="#" class="core-md-ref" data-kind="${kind}" data-id="${id}">${id}</a>`
}

// ---- Render reativo --------------------------------------------------------

const html = computed(() => md.render(props.body || ''))

function resolveLookup(kind: RefKind, id: string): { removed: boolean; pending: boolean; label?: string } {
  if (kind === 'E') {
    const pool = props.refs.evidence ?? []
    if (props.evidencePending || pool.length === 0) return { removed: false, pending: true }
    const hit = pool.find(e => e.id === id)
    return { removed: !hit, pending: false, label: hit?.label }
  }
  const pool = (kind === 'D' ? props.refs.subdoc : props.refs.attachment) ?? []
  const hit = pool.find(e => e.id === id)
  return { removed: !hit, pending: false, label: hit?.label }
}

// ---- Delegated click + state attribute -------------------------------------

const rootRef = ref<HTMLDivElement | null>(null)

function decorateRefs(): void {
  const root = rootRef.value
  if (!root) return
  const anchors = root.querySelectorAll<HTMLAnchorElement>('a.core-md-ref')
  anchors.forEach(a => {
    const kind = (a.dataset.kind || 'E') as RefKind
    const id = a.dataset.id || ''
    const { removed, pending, label } = resolveLookup(kind, id)
    a.dataset.state = removed ? 'removed' : pending ? 'pending' : 'ok'
    if (label) a.setAttribute('title', `${id} · ${label}`)
    else if (removed) a.setAttribute('title', `${id} · removida`)
    else if (pending) a.setAttribute('title', `${id} · disponível na Fatia 4`)
    else a.setAttribute('title', id)
  })
}

function onClickDelegated(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  const a = target.closest<HTMLAnchorElement>('a.core-md-ref')
  if (!a) return
  e.preventDefault()
  const kind = (a.dataset.kind || 'E') as RefKind
  const id = a.dataset.id || ''
  const { removed, pending } = resolveLookup(kind, id)
  emit('ref-click', { kind, id, removed, pending })
}

watch([html, () => props.refs, () => props.evidencePending], () => {
  // Aguarda o reflow do innerHTML antes de decorar.
  queueMicrotask(decorateRefs)
}, { immediate: true })

onBeforeUnmount(() => {
  // listener delegated removido via Vue ao desmontar — nada a fazer.
})
</script>

<template>
  <div
    ref="rootRef"
    class="core-md-view"
    v-html="html"
    @click="onClickDelegated"
  />
</template>

<style scoped>
.core-md-view {
  padding: 14px 16px;
  background: var(--core-surface, #fff);
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 9px;
  color: var(--core-ink, #1A1714);
  font-family: var(--core-font-sans, ui-sans-serif, system-ui);
  font-size: 14px;
  line-height: 1.55;
  overflow: auto;
}

/* Tipografia básica */
.core-md-view :deep(h1),
.core-md-view :deep(h2),
.core-md-view :deep(h3),
.core-md-view :deep(h4) {
  color: var(--core-ink, #1A1714);
  font-weight: 600;
  margin: 1.2em 0 0.5em;
  line-height: 1.25;
}
.core-md-view :deep(h1) { font-size: 1.5em; }
.core-md-view :deep(h2) { font-size: 1.25em; }
.core-md-view :deep(h3) { font-size: 1.1em; }
.core-md-view :deep(p) { margin: 0.6em 0; }
.core-md-view :deep(ul),
.core-md-view :deep(ol) { padding-left: 1.4em; margin: 0.6em 0; }
.core-md-view :deep(li) { margin: 0.2em 0; }
.core-md-view :deep(blockquote) {
  border-left: 3px solid var(--core-line-2, #EFEBE4);
  padding-left: 0.8em;
  color: var(--core-ink-2, #3A332D);
  margin: 0.6em 0;
}
.core-md-view :deep(code) {
  font-family: var(--core-font-mono, ui-monospace, monospace);
  background: var(--core-paper-2, #F3EFE7);
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 0.92em;
}
.core-md-view :deep(pre) {
  background: var(--core-paper-2, #F3EFE7);
  padding: 10px 12px;
  border-radius: 6px;
  overflow: auto;
  font-family: var(--core-font-mono, ui-monospace, monospace);
  font-size: 0.92em;
}
.core-md-view :deep(table) {
  border-collapse: collapse;
  margin: 0.8em 0;
  font-size: 0.95em;
}
.core-md-view :deep(th),
.core-md-view :deep(td) {
  border: 1px solid var(--core-line, #E5E0D8);
  padding: 4px 8px;
  text-align: left;
}
.core-md-view :deep(th) {
  background: var(--core-paper-2, #F3EFE7);
  font-weight: 600;
}

/* Refs — pills inline */
.core-md-view :deep(a.core-md-ref) {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  font-family: var(--core-font-mono, ui-monospace, monospace);
  font-size: 0.88em;
  font-weight: 500;
  text-decoration: none;
  margin: 0 1px;
  border: 1px solid transparent;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}
.core-md-view :deep(a.core-md-ref:hover) {
  filter: brightness(0.97);
}
.core-md-view :deep(a.core-md-ref[data-kind="E"]) {
  background: var(--core-ai-soft, #ECEAFE);
  color: var(--core-ai-700, #4338CA);
}
.core-md-view :deep(a.core-md-ref[data-kind="D"]) {
  background: var(--core-info-soft, #E8F0FB);
  color: var(--core-info-700, #1E40AF);
}
.core-md-view :deep(a.core-md-ref[data-kind="A"]) {
  background: var(--core-chip, #F3EEE6);
  color: var(--core-ink-2, #3A332D);
}
.core-md-view :deep(a.core-md-ref[data-state="removed"]) {
  background: var(--core-danger-soft, #FBE6E6);
  color: var(--core-danger, #C44545);
  text-decoration: line-through;
}
.core-md-view :deep(a.core-md-ref[data-state="pending"]) {
  background: transparent;
  color: var(--core-ai, #5B4FE9);
  border-color: var(--core-ai, #5B4FE9);
  border-style: dashed;
}
</style>
