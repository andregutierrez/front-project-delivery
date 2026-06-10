<script setup lang="ts">
import { computed } from 'vue'

type Variant = 'default' | 'raised' | 'subtle' | 'outline' | 'ghost'

const props = withDefaults(defineProps<{
  variant?: Variant
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
  borderTone?: 'default' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'
}>(), {
  variant: 'default',
  padding: 'md',
  interactive: false,
  borderTone: 'default',
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const variantClass = computed(() => {
  switch (props.variant) {
    case 'raised': return 'bg-surface border border-line shadow-md'
    case 'subtle': return 'bg-paper-2 border border-line-2'
    case 'outline': return 'bg-transparent border border-line'
    case 'ghost': return 'bg-transparent border border-transparent'
    default: return 'bg-surface border border-line shadow-xs'
  }
})

const paddingClass = computed(() => {
  switch (props.padding) {
    case 'none': return 'p-0'
    case 'sm': return 'p-3'
    case 'lg': return 'p-6'
    default: return 'p-4'
  }
})

const borderToneClass = computed(() => {
  switch (props.borderTone) {
    case 'brand': return 'border-l-2 border-l-brand-500'
    case 'ai': return 'border-l-2 border-l-ai-500'
    case 'success': return 'border-l-2 border-l-success-500'
    case 'warning': return 'border-l-2 border-l-warning-500'
    case 'danger': return 'border-l-2 border-l-danger-500'
    case 'info': return 'border-l-2 border-l-info-500'
    default: return ''
  }
})

const interactiveClass = computed(() =>
  props.interactive
    ? 'cursor-pointer transition-all duration-fast ease-core-out hover:border-line-2 hover:-translate-y-px hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand-500'
    : ''
)
</script>

<template>
  <article
    :class="['rounded-md', variantClass, paddingClass, borderToneClass, interactiveClass]"
    :tabindex="interactive ? 0 : undefined"
    :role="interactive ? 'button' : undefined"
    @click="interactive && $emit('click', $event)"
    @keydown.enter="interactive && emit('click', $event as unknown as MouseEvent)"
  >
    <slot />
  </article>
</template>
