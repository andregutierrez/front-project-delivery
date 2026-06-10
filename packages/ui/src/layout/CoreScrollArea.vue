<script setup lang="ts">
defineProps<{
  maxHeight?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <div
    class="overflow-auto"
    :style="{ maxHeight }"
    :class="{
      'p-0': padding === 'none',
      'p-2': padding === 'sm',
      'p-4': padding === 'md',
      'p-6': padding === 'lg',
    }"
  >
    <slot />
  </div>
</template>
