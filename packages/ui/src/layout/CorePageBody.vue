<script setup lang="ts">
withDefaults(defineProps<{
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>(), { padding: 'lg' })
</script>

<template>
  <section
    :class="{ 'p-0': padding === 'none', 'p-3': padding === 'sm', 'p-4': padding === 'md', 'p-6': padding === 'lg' }"
  >
    <slot />
  </section>
</template>
