<script setup lang="ts">
defineProps<{ keys?: string[]; label?: string }>()
</script>

<template>
  <kbd
    class="inline-flex items-center gap-0.5 rounded-xs border border-line bg-paper-2 px-1.5 py-0.5 text-2xs font-mono text-ink-2 shadow-xs"
    :aria-label="label"
  >
    <template v-if="keys && keys.length">
      <template v-for="(k, i) in keys" :key="i">
        <span>{{ k }}</span>
        <span v-if="i < keys.length - 1" class="text-ink-4">+</span>
      </template>
    </template>
    <slot v-else />
  </kbd>
</template>
