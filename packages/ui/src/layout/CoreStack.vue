<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around'
  as?: string
  grow?: boolean
}>(), {
  gap: 'md',
  align: 'stretch',
  justify: 'start',
})

const gapClass = computed(() => {
  switch (props.gap) {
    case 'none': return 'gap-0'
    case 'xs': return 'gap-1'
    case 'sm': return 'gap-2'
    case 'lg': return 'gap-6'
    case 'xl': return 'gap-8'
    default: return 'gap-4'
  }
})

const alignClass = computed(() => {
  switch (props.align) {
    case 'start': return 'items-start'
    case 'center': return 'items-center'
    case 'end': return 'items-end'
    default: return 'items-stretch'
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
  <component :is="Tag" :class="['flex flex-col', gapClass, alignClass, justifyClass, grow ? 'flex-1 min-h-0' : '']">
    <slot />
  </component>
</template>
