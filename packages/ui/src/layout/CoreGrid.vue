<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  columns?: number | string
  gap?: 'none' | 'sm' | 'md' | 'lg'
  minColumnWidth?: string
}>(), {
  columns: 3,
  gap: 'md',
})

const gapClass = computed(() => {
  switch (props.gap) {
    case 'none': return 'gap-0'
    case 'sm': return 'gap-2'
    case 'lg': return 'gap-6'
    default: return 'gap-4'
  }
})

const style = computed(() => {
  if (props.minColumnWidth) {
    return { gridTemplateColumns: `repeat(auto-fill, minmax(${props.minColumnWidth}, 1fr))` }
  }
  if (typeof props.columns === 'number') {
    return { gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))` }
  }
  return { gridTemplateColumns: props.columns }
})
</script>

<template>
  <div :class="['grid', gapClass]" :style="style">
    <slot />
  </div>
</template>
