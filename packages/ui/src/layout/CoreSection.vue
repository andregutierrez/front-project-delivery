<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  title?: string
  eyebrow?: string
  description?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
  divider?: boolean
}>(), {
  padding: 'md',
  divider: false,
})

const paddingClass = computed(() => {
  switch (props.padding) {
    case 'none': return ''
    case 'sm': return 'py-3'
    case 'lg': return 'py-8'
    default: return 'py-5'
  }
})
</script>

<template>
  <section :class="[paddingClass, divider ? 'border-b border-line' : '']">
    <header v-if="title || eyebrow || $slots.actions" class="flex items-start justify-between gap-4 mb-3">
      <div class="min-w-0">
        <div v-if="eyebrow" class="core-eyebrow mb-0.5">{{ eyebrow }}</div>
        <h2 v-if="title" class="text-lg font-semibold text-ink m-0">{{ title }}</h2>
        <p v-if="description" class="text-sm text-ink-3 mt-1">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="flex-shrink-0">
        <slot name="actions" />
      </div>
    </header>
    <slot />
  </section>
</template>
