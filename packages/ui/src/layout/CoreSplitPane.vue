<script setup lang="ts">
withDefaults(defineProps<{
  direction?: 'horizontal' | 'vertical'
  leftSize?: string
  divider?: boolean
}>(), {
  direction: 'horizontal',
  leftSize: '50%',
  divider: true,
})
</script>

<template>
  <div :class="['flex w-full h-full min-h-0', direction === 'vertical' ? 'flex-col' : 'flex-row']">
    <div
      :class="['min-h-0 min-w-0 flex flex-col', divider && direction === 'horizontal' ? 'border-r border-line' : '', divider && direction === 'vertical' ? 'border-b border-line' : '']"
      :style="direction === 'horizontal' ? { width: leftSize, flexShrink: 0 } : { height: leftSize, flexShrink: 0 }"
    >
      <slot name="left" />
    </div>
    <div class="flex-1 min-h-0 min-w-0 flex flex-col">
      <slot name="right" />
    </div>
  </div>
</template>
