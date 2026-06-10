<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'

defineProps<{
  icon?: string
  title?: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center py-12 px-6 text-ink-3">
    <span class="mb-3 text-ink-4 inline-flex items-center justify-center w-12 h-12 rounded-full bg-paper-2">
      <CoreIcon :name="icon ?? 'Inbox'" :size="22" />
    </span>
    <h3 v-if="title" class="text-base font-semibold text-ink mb-1">{{ title }}</h3>
    <p v-if="description" class="text-sm text-ink-3 max-w-sm">{{ description }}</p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
