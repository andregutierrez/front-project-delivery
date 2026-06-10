<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

type Tone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info' | 'ink'
type Variant = 'soft' | 'solid' | 'outline' | 'ghost'
type Size = 'xs' | 'sm' | 'md'

const props = withDefaults(defineProps<{
  tone?: Tone
  variant?: Variant
  size?: Size
  icon?: string
  dot?: boolean
}>(), {
  tone: 'neutral',
  variant: 'soft',
  size: 'sm',
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'h-4 px-1.5 text-2xs gap-1'
    case 'md': return 'h-6 px-2.5 text-sm gap-1.5'
    default: return 'h-5 px-2 text-xs gap-1'
  }
})

const toneClass = computed(() => {
  if (props.variant === 'solid') {
    switch (props.tone) {
      case 'brand': return 'bg-brand-500 text-white'
      case 'ai': return 'bg-ai-500 text-white'
      case 'success': return 'bg-success-500 text-white'
      case 'warning': return 'bg-warning-500 text-white'
      case 'danger': return 'bg-danger-500 text-white'
      case 'info': return 'bg-info-500 text-white'
      case 'ink': return 'bg-ink text-paper'
      default: return 'bg-ink-2 text-paper'
    }
  }
  if (props.variant === 'outline') {
    switch (props.tone) {
      case 'brand': return 'bg-transparent text-brand-700 border border-brand-200'
      case 'ai': return 'bg-transparent text-ai-700 border border-ai-200'
      case 'success': return 'bg-transparent text-success-700 border border-success-50'
      case 'warning': return 'bg-transparent text-warning-700 border border-warning-50'
      case 'danger': return 'bg-transparent text-danger-700 border border-danger-50'
      case 'info': return 'bg-transparent text-info-700 border border-info-50'
      case 'ink': return 'bg-transparent text-ink border border-line'
      default: return 'bg-transparent text-ink-2 border border-line'
    }
  }
  if (props.variant === 'ghost') {
    return 'bg-transparent text-ink-2'
  }
  // soft
  switch (props.tone) {
    case 'brand': return 'bg-brand-50 text-brand-700'
    case 'ai': return 'bg-ai-50 text-ai-700'
    case 'success': return 'bg-success-50 text-success-700'
    case 'warning': return 'bg-warning-50 text-warning-700'
    case 'danger': return 'bg-danger-50 text-danger-700'
    case 'info': return 'bg-info-50 text-info-700'
    case 'ink': return 'bg-paper-2 text-ink'
    default: return 'bg-paper-2 text-ink-2'
  }
})

const dotColor = computed(() => {
  switch (props.tone) {
    case 'brand': return 'bg-brand-500'
    case 'ai': return 'bg-ai-500'
    case 'success': return 'bg-success-500'
    case 'warning': return 'bg-warning-500'
    case 'danger': return 'bg-danger-500'
    case 'info': return 'bg-info-500'
    case 'ink': return 'bg-ink'
    default: return 'bg-ink-3'
  }
})

const iconSize = computed(() => props.size === 'md' ? 12 : 10)
</script>

<template>
  <span
    :class="['inline-flex items-center rounded-sm font-medium whitespace-nowrap', sizeClass, toneClass]"
  >
    <span v-if="dot" :class="['inline-block w-1.5 h-1.5 rounded-full', dotColor]" />
    <CoreIcon v-if="icon" :name="icon" :size="iconSize" />
    <slot />
  </span>
</template>
