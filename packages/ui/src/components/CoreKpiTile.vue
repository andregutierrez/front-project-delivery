<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'default' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

const props = withDefaults(defineProps<{
  label: string
  value: string | number
  qualifier?: string
  tone?: Tone
  ariaLabel?: string
}>(), {
  tone: 'default',
})

const valueToneClass = computed(() => {
  switch (props.tone) {
    case 'brand': return 'text-brand-600'
    case 'ai': return 'text-ai-700'
    case 'success': return 'text-success-700'
    case 'warning': return 'text-warning-700'
    case 'danger': return 'text-danger-700'
    case 'info': return 'text-info-700'
    default: return 'text-ink'
  }
})
</script>

<template>
  <div
    class="flex flex-col px-[18px] py-[14px] min-w-0"
    :aria-label="ariaLabel ?? label"
    role="group"
  >
    <span class="text-[10.5px] font-medium uppercase tracking-[0.1em] text-ink-3 mb-1.5">
      {{ label }}
    </span>
    <span :class="['text-[24px] font-bold leading-none tracking-[-0.015em]', valueToneClass]">
      {{ value }}
    </span>
    <span v-if="qualifier" class="text-xs text-ink-2 mt-1.5">
      {{ qualifier }}
    </span>
    <div v-if="$slots.trend" class="mt-2">
      <slot name="trend" />
    </div>
  </div>
</template>
