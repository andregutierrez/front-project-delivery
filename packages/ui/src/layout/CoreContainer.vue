<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>(), {
  size: 'xl',
  padding: 'md',
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'max-w-2xl'
    case 'md': return 'max-w-4xl'
    case 'lg': return 'max-w-6xl'
    case 'full': return 'max-w-none'
    default: return 'max-w-7xl'
  }
})

const padClass = computed(() => {
  switch (props.padding) {
    case 'none': return ''
    case 'sm': return 'px-3 py-2'
    case 'lg': return 'px-8 py-6'
    default: return 'px-5 py-4'
  }
})
</script>

<template>
  <div :class="['mx-auto w-full', sizeClass, padClass]">
    <slot />
  </div>
</template>
