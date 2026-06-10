<script setup lang="ts">
import { computed } from 'vue'

export type CoreListRowAccent = 'none' | 'ai' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
export type CoreListRowTone = 'default' | 'muted' | 'highlight'
export type CoreListRowDensity = 'comfortable' | 'compact'

const props = withDefaults(defineProps<{
  /** Marca a linha como clicável (cursor, hover, foco, role=button). */
  clickable?: boolean
  /** Estado "selecionado" (mantém background de hover). */
  active?: boolean
  /** Border-left de acento opcional (4 modos semânticos). */
  accent?: CoreListRowAccent
  /** Tonalidade do fundo. `muted` para decididas; `highlight` para foco/destaque (laranja suave). */
  tone?: CoreListRowTone
  /** Densidade vertical. */
  density?: CoreListRowDensity
  /** Variante "plana": remove borda/raio/fundo de card; vira linha dividida por hairline.
   *  Use para listas densas (stakeholders, entrevistas, etc.) dentro de um CorePanel. */
  flat?: boolean
  /** Renderiza como `<a>` (necessita `href`); padrão é `<article>`. */
  href?: string
}>(), {
  clickable: false,
  active: false,
  accent: 'none',
  tone: 'default',
  density: 'comfortable',
  flat: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const rowClasses = computed(() => {
  const cls = ['core-list-row']
  cls.push(`is-density-${props.density}`)
  cls.push(`is-tone-${props.tone}`)
  if (props.accent !== 'none') cls.push(`is-accent-${props.accent}`)
  if (props.clickable) cls.push('is-clickable')
  if (props.active) cls.push('is-active')
  if (props.flat) cls.push('is-flat')
  return cls
})

function onClick(e: MouseEvent) {
  if (props.clickable) emit('click', e)
}

function onKeydown(e: KeyboardEvent) {
  if (!props.clickable) return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    emit('click', e as unknown as MouseEvent)
  }
}
</script>

<template>
  <component
    :is="href ? 'a' : 'article'"
    :class="rowClasses"
    :href="href"
    :role="clickable && !href ? 'button' : undefined"
    :tabindex="clickable ? 0 : undefined"
    :aria-current="active ? 'true' : undefined"
    @click="onClick"
    @keydown="onKeydown"
  >
    <span v-if="$slots.start" class="core-list-row__start">
      <slot name="start" />
    </span>

    <span class="core-list-row__body">
      <slot />
    </span>

    <span v-if="$slots.end" class="core-list-row__end">
      <slot name="end" />
    </span>

    <span v-if="$slots.actions" class="core-list-row__actions" @click.stop>
      <slot name="actions" />
    </span>
  </component>
</template>

<style scoped>
.core-list-row {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: var(--core-surface, #fff);
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 9px;
  color: inherit;
  text-decoration: none;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.core-list-row.is-density-compact {
  padding: 6px 12px;
  gap: 10px;
}

.core-list-row.is-tone-muted {
  background: var(--core-paper-2, #F3EFE7);
  opacity: 0.78;
}
.core-list-row.is-tone-highlight {
  background: var(--core-act-form-bg, #FEF5EF);
  border-color: var(--core-500, #E85D2F);
}

.core-list-row.is-accent-ai {
  border-left: 3px solid var(--core-ai-500, #5B4FE9);
}
.core-list-row.is-accent-accent {
  border-left: 3px solid var(--core-500, #E85D2F);
}
.core-list-row.is-accent-success {
  border-left: 3px solid var(--core-ok, #2B8A4F);
}
.core-list-row.is-accent-warning {
  border-left: 3px solid var(--core-warn, #C97A12);
}
.core-list-row.is-accent-danger {
  border-left: 3px solid var(--core-danger, #C44545);
}
.core-list-row.is-accent-info {
  border-left: 3px solid var(--core-info, #2A6FDB);
}

.core-list-row.is-clickable {
  cursor: pointer;
}
.core-list-row.is-clickable:hover {
  background: var(--core-row-hover, #FAF6F0);
  border-color: var(--core-line-2, #EFEBE4);
}
.core-list-row.is-clickable:focus-visible {
  outline: 2px solid var(--core-500, #E85D2F);
  outline-offset: 2px;
}

.core-list-row.is-active {
  background: var(--core-row-hover, #FAF6F0);
  border-color: var(--core-line-2, #EFEBE4);
}

.core-list-row__start {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.core-list-row__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.core-list-row__end {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}
.core-list-row__actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

/* Variante plana — linha dividida por hairline, sem aparência de card. */
.core-list-row.is-flat {
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  border-bottom: 1px solid var(--core-line-2, #EFEBE4);
}
.core-list-row.is-flat:last-child {
  border-bottom: 0;
}
.core-list-row.is-flat.is-clickable:hover {
  background: var(--core-row-hover, #FAF6F0);
}
.core-list-row.is-flat.is-active {
  background: var(--core-row-hover, #FAF6F0);
}
</style>
