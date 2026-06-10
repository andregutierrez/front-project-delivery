<script setup lang="ts">
import { computed } from 'vue'
import CoreAvatar from './CoreAvatar.vue'

const props = withDefaults(defineProps<{
  people: { name: string; src?: string }[]
  max?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
}>(), {
  max: 4,
  size: 'sm',
})

const visible = computed(() => props.people.slice(0, props.max))
const extra = computed(() => props.people.length - props.max)

const overlapClass = computed(() => {
  switch (props.size) {
    case 'xs': return '-ml-1.5'
    case 'lg': return '-ml-2.5'
    default: return '-ml-2'
  }
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'h-5 w-5 text-2xs'
    case 'sm': return 'h-6 w-6 text-xs'
    case 'lg': return 'h-10 w-10 text-md'
    default: return 'h-8 w-8 text-sm'
  }
})
</script>

<template>
  <span class="inline-flex items-center">
    <span v-for="(p, i) in visible" :key="i" :class="[i > 0 ? overlapClass : '', 'ring-2 ring-surface rounded-full inline-flex']">
      <CoreAvatar :name="p.name" :src="p.src" :size="size" />
    </span>
    <span
      v-if="extra > 0"
      :class="[overlapClass, 'inline-flex items-center justify-center rounded-full bg-paper-2 text-ink-3 font-semibold ring-2 ring-surface', sizeClass]"
    >+{{ extra }}</span>
  </span>
</template>
