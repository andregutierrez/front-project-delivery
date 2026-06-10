<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'accent' | 'ai' | 'info' | 'warn'

const props = withDefaults(defineProps<{
  /** Indica se a zona está ativa (visível durante drag). */
  active?: boolean
  /** Tom visual. */
  tone?: Tone
  /** Densidade do padding interno. */
  padding?: 'sm' | 'md' | 'lg'
}>(), {
  active: false,
  tone: 'accent',
  padding: 'md',
})

const toneClass = computed(() => {
  switch (props.tone) {
    case 'ai': return 'border-ai-500 bg-ai-tint text-ai-700'
    case 'info': return 'border-capacity-info bg-capacity-info-soft text-capacity-info'
    case 'warn': return 'border-capacity-warn bg-capacity-warn-soft text-capacity-warn'
    default: return 'border-brand-500 bg-brand-50 text-brand-700'
  }
})

const paddingClass = computed(() => {
  switch (props.padding) {
    case 'sm': return 'p-2'
    case 'lg': return 'p-5'
    default: return 'p-3'
  }
})
</script>

<template>
  <div
    v-if="active"
    :class="[
      'rounded-lg border-2 border-dashed text-xs font-medium text-center transition-all duration-fast ease-core-out',
      toneClass,
      paddingClass,
    ]"
    role="region"
    aria-live="polite"
  >
    <slot />
  </div>
</template>
