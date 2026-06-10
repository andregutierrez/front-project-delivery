<script setup lang="ts">
import { computed } from 'vue'

type Variant = 'body' | 'caption' | 'overline' | 'mono' | 'lead' | 'h1' | 'h2' | 'h3' | 'h4'
type Tone = 'default' | 'muted' | 'subtle' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info' | 'inherit'
type Weight = 'regular' | 'medium' | 'semibold' | 'bold'

const props = withDefaults(defineProps<{
  variant?: Variant
  tone?: Tone
  weight?: Weight
  as?: string
  truncate?: boolean
  align?: 'left' | 'center' | 'right'
}>(), {
  variant: 'body',
  tone: 'default',
  align: 'left',
  truncate: false,
})

const Tag = computed(() => {
  if (props.as) return props.as
  switch (props.variant) {
    case 'h1': return 'h1'
    case 'h2': return 'h2'
    case 'h3': return 'h3'
    case 'h4': return 'h4'
    case 'caption':
    case 'overline':
    case 'mono':
      return 'span'
    default:
      return 'p'
  }
})

const sizeClass = computed(() => {
  switch (props.variant) {
    case 'h1': return 'text-3xl leading-tight tracking-tight font-semibold'
    case 'h2': return 'text-2xl leading-tight tracking-tight font-semibold'
    case 'h3': return 'text-xl leading-snug font-semibold'
    case 'h4': return 'text-lg leading-snug font-semibold'
    case 'lead': return 'text-md leading-snug'
    case 'caption': return 'text-xs leading-snug'
    case 'overline': return 'text-2xs uppercase tracking-widest font-mono'
    case 'mono': return 'text-sm font-mono'
    default: return 'text-base leading-normal'
  }
})

const toneClass = computed(() => {
  switch (props.tone) {
    case 'muted': return 'text-ink-2'
    case 'subtle': return 'text-ink-3'
    case 'brand': return 'text-brand-600'
    case 'ai': return 'text-ai-700'
    case 'success': return 'text-success-700'
    case 'warning': return 'text-warning-700'
    case 'danger': return 'text-danger-700'
    case 'info': return 'text-info-700'
    case 'inherit': return ''
    default: return 'text-ink'
  }
})

const weightClass = computed(() => {
  if (!props.weight) return ''
  switch (props.weight) {
    case 'regular': return 'font-normal'
    case 'medium': return 'font-medium'
    case 'semibold': return 'font-semibold'
    case 'bold': return 'font-bold'
    default: return ''
  }
})

const alignClass = computed(() => {
  if (props.align === 'center') return 'text-center'
  if (props.align === 'right') return 'text-right'
  return ''
})

const truncateClass = computed(() => props.truncate ? 'truncate' : '')
</script>

<template>
  <component
    :is="Tag"
    :class="[sizeClass, toneClass, weightClass, alignClass, truncateClass, 'm-0']"
  >
    <slot />
  </component>
</template>
