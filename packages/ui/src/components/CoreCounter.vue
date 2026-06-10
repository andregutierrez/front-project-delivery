<script setup lang="ts">
withDefaults(defineProps<{
  value: number | string
  tone?: 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger'
}>(), {
  tone: 'neutral',
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-2xs font-mono font-semibold',
      tone === 'brand' ? 'bg-brand-500 text-white' :
      tone === 'ai' ? 'bg-ai-500 text-white' :
      tone === 'success' ? 'bg-success-500 text-white' :
      tone === 'warning' ? 'bg-warning-500 text-white' :
      tone === 'danger' ? 'bg-danger-500 text-white' :
      'bg-paper-2 text-ink-2 border border-line'
    ]"
  >{{ value }}</span>
</template>
