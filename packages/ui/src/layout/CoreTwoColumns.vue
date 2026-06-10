<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  split?: '1/3' | '1/2' | '2/3' | '1/4' | '3/4' | 'auto'
  gap?: 'none' | 'sm' | 'md' | 'lg'
  reverse?: boolean
  collapse?: boolean
}>(), {
  split: '1/2',
  gap: 'md',
  reverse: false,
  collapse: false,
})

const template = computed(() => {
  switch (props.split) {
    case '1/3': return '1fr 2fr'
    case '2/3': return '2fr 1fr'
    case '1/4': return '1fr 3fr'
    case '3/4': return '3fr 1fr'
    case 'auto': return 'auto 1fr'
    default: return '1fr 1fr'
  }
})

const gapClass = computed(() => {
  switch (props.gap) {
    case 'none': return 'gap-0'
    case 'sm': return 'gap-2'
    case 'lg': return 'gap-6'
    default: return 'gap-4'
  }
})
</script>

<template>
  <div :class="['grid w-full min-h-0', gapClass, reverse ? 'direction-rtl' : '']" :style="{ gridTemplateColumns: template }">
    <div class="min-w-0 min-h-0">
      <slot name="left" />
    </div>
    <div class="min-w-0 min-h-0">
      <slot name="right" />
    </div>
  </div>
</template>
