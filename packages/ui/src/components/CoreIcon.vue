<script setup lang="ts">
import { computed, type FunctionalComponent } from 'vue'
import * as Icons from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  name: string
  size?: number | string
  strokeWidth?: number
  color?: string
}>(), {
  size: 16,
  strokeWidth: 1.6,
})

const Component = computed<FunctionalComponent | null>(() => {
  const icon = (Icons as unknown as Record<string, FunctionalComponent | undefined>)[props.name]
  return icon ?? null
})
</script>

<template>
  <component
    v-if="Component"
    :is="Component"
    :size="size"
    :stroke-width="strokeWidth"
    :color="color"
    aria-hidden="true"
  />
</template>
