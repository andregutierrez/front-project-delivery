<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  value: number
  max?: number
  tone?: 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  size?: 'xs' | 'sm' | 'md'
  showLabel?: boolean
  label?: string
}>(), {
  max: 100,
  tone: 'brand',
  size: 'sm',
})

const pct = computed(() => Math.min(100, Math.max(0, (props.value / props.max) * 100)))

const toneClass = computed(() => {
  switch (props.tone) {
    case 'ai': return 'bg-ai-500'
    case 'success': return 'bg-success-500'
    case 'warning': return 'bg-warning-500'
    case 'danger': return 'bg-danger-500'
    case 'info': return 'bg-info-500'
    case 'neutral': return 'bg-ink-3'
    default: return 'bg-brand-500'
  }
})

const heightClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'h-1'
    case 'md': return 'h-2'
    default: return 'h-1.5'
  }
})
</script>

<template>
  <span class="block w-full">
    <span v-if="showLabel || label" class="flex justify-between mb-1">
      <span class="text-2xs text-ink-3">{{ label }}</span>
      <span class="text-2xs font-mono text-ink-2">{{ Math.round(pct) }}%</span>
    </span>
    <span :class="['block w-full rounded-full bg-line-2 overflow-hidden', heightClass]" role="progressbar" :aria-valuenow="value" :aria-valuemax="max">
      <span :class="['block h-full rounded-full transition-all duration-base ease-core-out', toneClass]" :style="{ width: pct + '%' }" />
    </span>
  </span>
</template>
