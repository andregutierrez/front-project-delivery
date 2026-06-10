<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

const props = withDefaults(defineProps<{
  /** Rótulo curto, renderizado uppercase. Ex.: "Fluxos". */
  label: string
  /** Valor exibido em monospace. Ex.: 3. */
  value: string | number
  tone?: Tone
  /** Quando true, ganha hover + cursor + tabindex. */
  clickable?: boolean
  ariaLabel?: string
}>(), {
  tone: 'neutral',
  clickable: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const toneClass = computed(() => {
  const base = 'border'
  switch (props.tone) {
    case 'brand':   return `${base} bg-brand-50 text-brand-700 border-brand-200`
    case 'ai':      return `${base} bg-ai-50 text-ai-700 border-ai-200`
    case 'success': return `${base} bg-success-50 text-success-700 border-success-50`
    case 'warning': return `${base} bg-warning-50 text-warning-700 border-warning-50`
    case 'danger':  return `${base} bg-danger-50 text-danger-700 border-danger-50`
    case 'info':    return `${base} bg-info-50 text-info-700 border-info-50`
    default:        return `${base} bg-paper-2 text-ink-2 border-line`
  }
})

const hoverClass = computed(() =>
  props.clickable
    ? 'cursor-pointer hover:border-info-500 hover:text-info-700 transition-colors'
    : ''
)

function onClick(event: MouseEvent) {
  if (props.clickable) emit('click', event)
}

function onKey(event: KeyboardEvent) {
  if (!props.clickable) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('click', event as unknown as MouseEvent)
  }
}
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1 rounded-sm whitespace-nowrap px-1.5 py-px',
      toneClass,
      hoverClass,
    ]"
    :role="clickable ? 'button' : undefined"
    :tabindex="clickable ? 0 : undefined"
    :aria-label="ariaLabel ?? `${label}: ${value}`"
    @click="onClick"
    @keydown="onKey"
  >
    <span class="text-[10.5px] uppercase tracking-wide opacity-75">{{ label }}</span>
    <span class="font-mono text-xs">{{ value }}</span>
  </span>
</template>
