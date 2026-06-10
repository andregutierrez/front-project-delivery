<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

type Variant = 'primary' | 'secondary' | 'ghost' | 'ghost-accent' | 'subtle' | 'danger' | 'ai' | 'ai-subtle'
type Size = 'xs' | 'sm' | 'md' | 'lg'

const props = withDefaults(defineProps<{
  variant?: Variant
  size?: Size
  iconLeft?: string
  iconRight?: string
  iconOnly?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  block?: boolean
  ariaLabel?: string
}>(), {
  variant: 'secondary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const variantClass = computed(() => {
  switch (props.variant) {
    case 'primary':
      return 'bg-brand-500 text-white border border-brand-500 hover:bg-brand-600 hover:border-brand-600 active:bg-brand-700 disabled:bg-brand-300 disabled:border-brand-300 disabled:cursor-not-allowed shadow-sm'
    case 'ghost':
      return 'bg-transparent text-ink border border-transparent hover:bg-paper-2 active:bg-line-3'
    case 'ghost-accent':
      // Invisível por padrão; em hover do pai .group fica em accent-soft; em hover próprio fica preenchido.
      return 'bg-transparent text-ink-4 border border-transparent group-hover:bg-brand-50 group-hover:text-brand-500 group-hover:border-brand-100 hover:!bg-brand-500 hover:!text-white hover:!border-brand-500 transition-colors duration-fast'
    case 'subtle':
      return 'bg-paper-2 text-ink border border-line hover:bg-line-3 hover:border-line-2 active:bg-line-2'
    case 'danger':
      return 'bg-danger-500 text-white border border-danger-500 hover:bg-danger-700 hover:border-danger-700 disabled:opacity-50 disabled:cursor-not-allowed'
    case 'ai':
      return 'bg-ai-500 text-white border border-ai-500 hover:bg-ai-600 hover:border-ai-600 shadow-sm'
    case 'ai-subtle':
      return 'bg-ai-50 text-ai-500 border border-ai-100 hover:bg-ai-100 hover:border-ai-200 active:bg-ai-200 disabled:opacity-50 disabled:cursor-not-allowed'
    default:
      return 'bg-surface text-ink border border-line hover:bg-paper-2 hover:border-line-2 active:bg-line-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs'
  }
})

const sizeClass = computed(() => {
  if (props.iconOnly) {
    switch (props.size) {
      case 'xs': return 'h-6 w-6'
      case 'sm': return 'h-7 w-7'
      case 'lg': return 'h-10 w-10'
      default: return 'h-8 w-8'
    }
  }
  switch (props.size) {
    case 'xs': return 'h-6 px-2 text-2xs gap-1'
    case 'sm': return 'h-7 px-2.5 text-xs gap-1.5'
    case 'lg': return 'h-10 px-4 text-md gap-2'
    default: return 'h-8 px-3 text-sm gap-1.5'
  }
})

const iconSize = computed(() => {
  switch (props.size) {
    case 'xs': return 11
    case 'sm': return 13
    case 'lg': return 17
    default: return 14
  }
})

function onClick(e: MouseEvent) {
  if (props.disabled || props.loading) return
  emit('click', e)
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-label="ariaLabel"
    :aria-busy="loading"
    :class="[
      'inline-flex items-center justify-center rounded-md font-medium transition-colors duration-fast ease-core-out outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-paper',
      variantClass,
      sizeClass,
      block ? 'w-full' : '',
    ]"
    @click="onClick"
  >
    <CoreIcon v-if="loading" name="LoaderCircle" :size="iconSize" class="animate-spin" />
    <CoreIcon v-else-if="iconOnly" :name="iconOnly" :size="iconSize" />
    <template v-else>
      <CoreIcon v-if="iconLeft" :name="iconLeft" :size="iconSize" />
      <slot />
      <CoreIcon v-if="iconRight" :name="iconRight" :size="iconSize" />
    </template>
  </button>
</template>
