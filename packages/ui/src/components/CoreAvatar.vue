<script setup lang="ts">
import { computed } from 'vue'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const props = withDefaults(defineProps<{
  name?: string
  src?: string
  size?: Size
  tone?: 'default' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'
  variant?: 'filled' | 'unassigned'
  unassignedLabel?: string
}>(), {
  size: 'md',
  tone: 'default',
  variant: 'filled',
  unassignedLabel: 'Não atribuído',
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'h-5 w-5 text-2xs'
    case 'sm': return 'h-6 w-6 text-xs'
    case 'lg': return 'h-10 w-10 text-md'
    case 'xl': return 'h-12 w-12 text-lg'
    default: return 'h-8 w-8 text-sm'
  }
})

const initials = computed(() => {
  if (!props.name) return '?'
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase()
})

// Deterministic color based on name hash
const bgClass = computed(() => {
  if (props.tone !== 'default') {
    switch (props.tone) {
      case 'brand': return 'bg-brand-100 text-brand-700'
      case 'ai': return 'bg-ai-100 text-ai-700'
      case 'success': return 'bg-success-50 text-success-700'
      case 'warning': return 'bg-warning-50 text-warning-700'
      case 'danger': return 'bg-danger-50 text-danger-700'
      case 'info': return 'bg-info-50 text-info-700'
    }
  }
  if (!props.name) return 'bg-paper-2 text-ink-3'
  const hash = props.name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const palette = [
    'bg-brand-100 text-brand-700',
    'bg-ai-100 text-ai-700',
    'bg-success-50 text-success-700',
    'bg-info-50 text-info-700',
    'bg-warning-50 text-warning-700',
    'bg-danger-50 text-danger-700',
  ]
  return palette[hash % palette.length]
})
</script>

<template>
  <span
    v-if="variant === 'unassigned'"
    :class="['inline-flex items-center justify-center rounded-full flex-shrink-0 text-ink-3 border border-dashed border-ink-5 bg-transparent hover:border-solid hover:border-brand-500 hover:text-brand-500 transition-colors duration-fast cursor-pointer', sizeClass]"
    style="border-width: 1.5px"
    :title="unassignedLabel"
    :aria-label="unassignedLabel"
    role="img"
  >
    <span aria-hidden="true">+</span>
  </span>
  <span
    v-else
    :class="['inline-flex items-center justify-center rounded-full font-semibold overflow-hidden flex-shrink-0', sizeClass, bgClass]"
    :title="name"
    :aria-label="name"
  >
    <img v-if="src" :src="src" :alt="name ?? ''" class="h-full w-full object-cover" />
    <span v-else>{{ initials }}</span>
  </span>
</template>
