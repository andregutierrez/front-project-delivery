<script setup lang="ts">
defineProps<{ label?: string }>()
</script>

<template>
  <div class="px-2 mb-3">
    <div v-if="label" class="px-2 mb-1 text-2xs font-mono uppercase tracking-widest text-ink-4">{{ label }}</div>
    <div class="flex flex-col gap-0.5">
      <slot />
    </div>
  </div>
</template>
