<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'
import CoreLink from './CoreLink.vue'

defineProps<{
  items: { label: string; to?: string }[]
}>()
</script>

<template>
  <nav aria-label="Caminho" class="inline-flex items-center gap-1.5 text-xs">
    <template v-for="(item, i) in items" :key="i">
      <CoreLink v-if="i < items.length - 1 && item.to" :to="item.to" tone="muted" size="xs">{{ item.label }}</CoreLink>
      <span v-else-if="i < items.length - 1" class="text-ink-3">{{ item.label }}</span>
      <span v-else class="text-ink font-medium">{{ item.label }}</span>
      <CoreIcon v-if="i < items.length - 1" name="ChevronRight" :size="11" class="text-ink-4" />
    </template>
  </nav>
</template>
