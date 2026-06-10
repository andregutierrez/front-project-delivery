<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  gap?: 'none' | 'sm' | 'md' | 'lg'
  template?: string
}>(), {
  gap: 'md',
  template: '1fr 1fr 1fr',
})

const gapClass = computed(() => {
  switch (props.gap) {
    case 'none': return 'gap-0'
    case 'sm': return 'gap-2'
    case 'lg': return 'gap-6'
    default: return 'gap-4'
  }
})
</script>

<template>
  <div :class="['grid w-full min-h-0', gapClass]" :style="{ gridTemplateColumns: template }">
    <div class="min-w-0 min-h-0"><slot name="left" /></div>
    <div class="min-w-0 min-h-0"><slot name="center" /></div>
    <div class="min-w-0 min-h-0"><slot name="right" /></div>
  </div>
</template>
