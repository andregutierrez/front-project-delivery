<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg'
  tone?: 'brand' | 'ai' | 'neutral'
}>(), {
  size: 'md',
  tone: 'brand',
})

const dim = computed(() => {
  switch (props.size) {
    case 'xs': return 12
    case 'sm': return 14
    case 'lg': return 24
    default: return 16
  }
})

const colorClass = computed(() => {
  switch (props.tone) {
    case 'ai': return 'border-ai-500 border-t-transparent'
    case 'neutral': return 'border-ink-3 border-t-transparent'
    default: return 'border-brand-500 border-t-transparent'
  }
})
</script>

<template>
  <span
    :class="['inline-block rounded-full border-2 animate-spin', colorClass]"
    :style="{ width: dim + 'px', height: dim + 'px' }"
    role="status"
    aria-label="Carregando"
  />
</template>
