<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'

withDefaults(defineProps<{
  size?: 'xs' | 'sm' | 'md'
  ariaLabel?: string
  disabled?: boolean
}>(), {
  size: 'sm',
  ariaLabel: 'Arrastar para reordenar',
  disabled: false,
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center justify-center select-none transition-colors duration-fast text-ink-5 hover:text-ink-2',
      disabled ? 'cursor-not-allowed opacity-40' : 'cursor-grab active:cursor-grabbing',
      size === 'xs' ? 'h-4 w-3' : size === 'md' ? 'h-6 w-4' : 'h-5 w-3.5',
    ]"
    role="button"
    :aria-label="ariaLabel"
    :aria-disabled="disabled"
    draggable="false"
  >
    <CoreIcon name="GripVertical" :size="size === 'xs' ? 12 : size === 'md' ? 16 : 14" />
  </span>
</template>
