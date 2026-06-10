<script setup lang="ts">
withDefaults(defineProps<{
  orientation?: 'horizontal' | 'vertical'
  spacing?: 'none' | 'sm' | 'md' | 'lg'
}>(), { orientation: 'horizontal', spacing: 'none' })
</script>

<template>
  <hr
    v-if="orientation === 'horizontal'"
    :class="['border-0 bg-line w-full', { 'h-px my-0': spacing === 'none', 'h-px my-2': spacing === 'sm', 'h-px my-4': spacing === 'md', 'h-px my-6': spacing === 'lg' }]"
    aria-hidden="true"
  />
  <span
    v-else
    :class="['inline-block bg-line w-px h-full', { 'mx-2': spacing === 'sm', 'mx-4': spacing === 'md', 'mx-6': spacing === 'lg' }]"
    aria-hidden="true"
  />
</template>
