<script setup lang="ts">
/**
 * CorePanel — superfície de painel com faixa de cabeçalho.
 *
 * Substitui o padrão "card branco + header band" que vinha sendo montado à mão
 * com `<div :style>` nas páginas. Cabeçalho = ícone + título (overline) +
 * contador + ações (slot) + tag de endpoint opcional. Corpo = slot default.
 *
 *   <CorePanel icon="Users" title="Stakeholders" :count="4" code="stakeholder_get_v1">
 *     <template #actions><CoreButton size="sm" icon-left="Plus">Adicionar</CoreButton></template>
 *     …linhas…
 *   </CorePanel>
 */
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'
import CoreText from './CoreText.vue'
import CoreCounter from './CoreCounter.vue'

type Accent = 'none' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

const props = withDefaults(defineProps<{
  /** Título da faixa (renderizado como overline). */
  title?: string
  /** Ícone Lucide à esquerda do título. */
  icon?: string
  /** Contador exibido após o título. */
  count?: number | string | null
  /** Tag mono de endpoint/origem, alinhada à direita (ex.: "stakeholder_get_v1"). */
  code?: string
  /** Borda de acento à esquerda (semântica). */
  accent?: Accent
  /** Padding do corpo. */
  padding?: 'none' | 'sm' | 'md'
}>(), {
  accent: 'none',
  padding: 'sm',
  count: null,
})

const accentClass = computed(() => {
  switch (props.accent) {
    case 'brand': return 'border-l-2 border-l-brand-500'
    case 'ai': return 'border-l-2 border-l-ai-500'
    case 'success': return 'border-l-2 border-l-success-500'
    case 'warning': return 'border-l-2 border-l-warning-500'
    case 'danger': return 'border-l-2 border-l-danger-500'
    case 'info': return 'border-l-2 border-l-info-500'
    default: return ''
  }
})

const bodyClass = computed(() => {
  switch (props.padding) {
    case 'none': return 'p-0'
    case 'md': return 'p-4'
    default: return 'p-3'
  }
})

const hasHeader = computed(() => !!(props.title || props.icon))
</script>

<template>
  <section :class="['rounded-lg bg-surface border border-line shadow-xs overflow-hidden', accentClass]">
    <header
      v-if="hasHeader"
      class="flex items-center gap-2 h-9 px-3.5 bg-paper-2 border-b border-line"
    >
      <CoreIcon v-if="icon" :name="icon" :size="14" class="text-ink-3 shrink-0" />
      <CoreText v-if="title" variant="overline" tone="muted" as="span">{{ title }}</CoreText>
      <CoreCounter v-if="count !== null && count !== undefined" :value="count" />
      <span class="flex-1" />
      <slot name="actions" />
      <span
        v-if="code"
        class="font-mono text-2xs text-info-700 bg-info-50 border border-info-50 rounded-sm px-1.5 py-px whitespace-nowrap"
      >{{ code }}</span>
    </header>
    <div :class="bodyClass">
      <slot />
    </div>
  </section>
</template>
