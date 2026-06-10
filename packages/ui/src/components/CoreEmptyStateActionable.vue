<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'

defineProps<{
  icon?: string
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-3 p-4 rounded-lg border border-dashed border-line bg-paper-2/60">
    <div class="flex items-start gap-3">
      <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-paper text-ink-3 flex-shrink-0">
        <CoreIcon :name="icon ?? 'Sparkles'" :size="16" />
      </span>
      <div class="flex-1 min-w-0">
        <h3 class="text-sm font-semibold text-ink leading-snug">{{ title }}</h3>
        <p v-if="description" class="text-xs text-ink-2 mt-1 leading-relaxed">{{ description }}</p>
      </div>
    </div>

    <div v-if="$slots.candidates" class="flex flex-col gap-1.5">
      <slot name="candidates" />
    </div>

    <div v-if="$slots.actions" class="flex flex-wrap gap-2 pt-1">
      <slot name="actions" />
    </div>
  </div>
</template>
