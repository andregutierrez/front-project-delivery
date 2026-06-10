<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around'
  wrap?: boolean
  as?: string
}>(), {
  gap: 'sm',
  align: 'center',
  justify: 'start',
  wrap: true,
})

const gapClass = computed(() => {
  switch (props.gap) {
    case 'none': return 'gap-0'
    case 'xs': return 'gap-1'
    case 'md': return 'gap-3'
    case 'lg': return 'gap-4'
    case 'xl': return 'gap-6'
    default: return 'gap-2'
  }
})

const alignClass = computed(() => {
  switch (props.align) {
    case 'start': return 'items-start'
    case 'end': return 'items-end'
    case 'baseline': return 'items-baseline'
    case 'stretch': return 'items-stretch'
    default: return 'items-center'
  }
})

const justifyClass = computed(() => {
  switch (props.justify) {
    case 'center': return 'justify-center'
    case 'end': return 'justify-end'
    case 'between': return 'justify-between'
    case 'around': return 'justify-around'
    default: return 'justify-start'
  }
})

const Tag = computed(() => props.as ?? 'div')
</script>

<template>
  <component :is="Tag" :class="['flex', gapClass, alignClass, justifyClass, wrap ? 'flex-wrap' : 'flex-nowrap']">
    <slot />
  </component>
</template>
