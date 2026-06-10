<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'warning' | 'danger' | 'info'

const props = withDefaults(defineProps<{
  /** Texto exibido. Default: "precisa revisão". */
  label?: string
  /** Cor semântica. Default: warning. */
  tone?: Tone
  /** Quando aparece pela primeira vez, anuncia via aria-live. */
  announce?: boolean
}>(), {
  label: 'precisa revisão',
  tone: 'warning',
  announce: false,
})

const toneClass = computed(() => {
  switch (props.tone) {
    case 'danger': return 'bg-danger-50 text-danger-700'
    case 'info':   return 'bg-info-50 text-info-700'
    default:       return 'bg-warning-50 text-warning-700'
  }
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded-full uppercase whitespace-nowrap font-medium',
      'text-[10.5px] tracking-[0.06em] px-1.5 py-px',
      toneClass,
    ]"
    :role="announce ? 'status' : undefined"
    :aria-live="announce ? 'polite' : undefined"
  >
    {{ label }}
  </span>
</template>
