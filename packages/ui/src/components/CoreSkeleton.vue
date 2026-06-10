<script setup lang="ts">
withDefaults(defineProps<{
  width?: string | number
  height?: string | number
  rounded?: 'sm' | 'md' | 'lg' | 'full'
}>(), { rounded: 'sm' })
</script>

<template>
  <span
    :class="['block bg-paper-2 animate-pulse', { 'rounded-sm': rounded === 'sm', 'rounded-md': rounded === 'md', 'rounded-lg': rounded === 'lg', 'rounded-full': rounded === 'full' }]"
    :style="{
      width: typeof width === 'number' ? width + 'px' : width || '100%',
      height: typeof height === 'number' ? height + 'px' : height || '14px'
    }"
    aria-hidden="true"
  />
</template>
