<script setup lang="ts">
import { computed } from 'vue'
import CoreText from './CoreText.vue'

export type EvidenceCardKind =
  | 'form' | 'interview' | 'survey' | 'data' | 'call' | 'proto' | 'compete' | 'workshop' | string

const props = withDefaults(defineProps<{
  /** Kind da evidência (alimenta cor da tag via --core-act-*-bg/fg). */
  kind: EvidenceCardKind
  /** Label curto exibido como tag (ex.: "INTERVIEW", "DATA"). */
  kindLabel?: string
  /** Título da evidência. */
  title: string
  /** Resumo (até ~2 linhas). */
  summary: string
  /** Data ISO ou label pré-formatado. */
  date?: string
  /** Duração / meta texto à esquerda do footer (ex.: "28min · #voz-do-cliente"). */
  meta?: string
  /** Tag(s) adicionais. */
  tags?: string[]
  /** Variant 'todo' = dashed, opacity-60 — evidência sugerida pelo co-piloto. */
  todo?: boolean
  /** Marca como clicável. */
  clickable?: boolean
}>(), {
  todo: false,
  clickable: true,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const cardClasses = computed(() => {
  const base = ['core-evidence-card']
  if (props.todo) base.push('is-todo')
  if (props.clickable) base.push('is-clickable')
  return base
})

const fmtDate = computed(() => {
  if (!props.date) return ''
  try {
    return new Date(props.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
  } catch {
    return props.date
  }
})

const kindLabelText = computed(() => (props.kindLabel ?? props.kind).toUpperCase())

function onClick(e: MouseEvent) {
  if (props.clickable) emit('click', e)
}
</script>

<template>
  <article
    :class="cardClasses"
    :role="clickable ? 'button' : undefined"
    :tabindex="clickable ? 0 : undefined"
    :data-kind="kind"
    @click="onClick"
    @keydown.enter="onClick($event as unknown as MouseEvent)"
  >
    <header class="core-evidence-head">
      <span class="core-evidence-kind">{{ kindLabelText }}</span>
      <span v-if="fmtDate" class="core-evidence-date">{{ fmtDate }}</span>
    </header>

    <CoreText variant="caption" weight="semibold" class="core-evidence-title">{{ title }}</CoreText>
    <CoreText variant="caption" class="core-evidence-summary" :class="{ 'opacity-70': todo }">{{ summary }}</CoreText>

    <footer v-if="meta || tags?.length" class="core-evidence-foot">
      <span v-if="meta" class="core-evidence-meta">{{ meta }}</span>
      <span v-if="tags?.length" class="core-evidence-tags">
        <span v-for="t in tags" :key="t" class="core-evidence-tag">#{{ t }}</span>
      </span>
    </footer>
  </article>
</template>

<style scoped>
.core-evidence-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px 11px;
  background: var(--core-surface, #fff);
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 9px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.core-evidence-card.is-clickable {
  cursor: pointer;
}
.core-evidence-card.is-clickable:hover {
  border-color: var(--core-line-2, #EFEBE4);
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.core-evidence-card.is-clickable:focus-visible {
  outline: 2px solid var(--core-500);
  outline-offset: 2px;
}
.core-evidence-card.is-todo {
  background: var(--core-paper-2, #F3EFE7);
  border-style: dashed;
  opacity: 0.85;
}

.core-evidence-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.core-evidence-kind {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: var(--core-font-mono, ui-monospace);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  background: var(--core-act-form-bg);
  color: var(--core-act-form-fg);
}
.core-evidence-date {
  font-family: var(--core-font-mono, ui-monospace);
  font-size: 10.5px;
  color: var(--core-ink-3, #6B635B);
}

/* Cores por kind via data-kind */
.core-evidence-card[data-kind="interview"] .core-evidence-kind {
  background: var(--core-act-interview-bg); color: var(--core-act-interview-fg);
}
.core-evidence-card[data-kind="form"] .core-evidence-kind {
  background: var(--core-act-form-bg); color: var(--core-act-form-fg);
}
.core-evidence-card[data-kind="survey"] .core-evidence-kind {
  background: var(--core-act-survey-bg); color: var(--core-act-survey-fg);
}
.core-evidence-card[data-kind="data"] .core-evidence-kind {
  background: var(--core-act-data-bg); color: var(--core-act-data-fg);
}
.core-evidence-card[data-kind="call"] .core-evidence-kind {
  background: var(--core-act-call-bg); color: var(--core-act-call-fg);
}
.core-evidence-card[data-kind="proto"] .core-evidence-kind {
  background: var(--core-act-proto-bg); color: var(--core-act-proto-fg);
}
.core-evidence-card[data-kind="compete"] .core-evidence-kind {
  background: var(--core-act-compete-bg); color: var(--core-act-compete-fg);
}
.core-evidence-card[data-kind="workshop"] .core-evidence-kind {
  background: var(--core-act-workshop-bg); color: var(--core-act-workshop-fg);
}

.core-evidence-title {
  font-size: 13.5px;
  line-height: 1.3;
}
.core-evidence-summary {
  color: var(--core-ink-2, #3A332D);
  line-height: 1.45;
}

.core-evidence-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--core-line-3, #F6F2EB);
  font-family: var(--core-font-mono, ui-monospace);
  font-size: 10.5px;
  color: var(--core-ink-3, #6B635B);
}
.core-evidence-tags { display: inline-flex; gap: 6px; flex-wrap: wrap; }
.core-evidence-tag { color: var(--core-ink-3, #6B635B); }
</style>
