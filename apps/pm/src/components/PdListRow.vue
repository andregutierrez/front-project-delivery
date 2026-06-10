<script setup lang="ts">
withDefaults(defineProps<{
  flat?: boolean
  clickable?: boolean
  active?: boolean
  density?: 'compact'
  accent?: string
}>(), {})
</script>

<template>
  <div
    class="flex items-center gap-3"
    :class="[
      !flat ? 'rounded border border-zinc-200 dark:border-zinc-700' : '',
      density === 'compact' ? 'px-3 py-1.5' : 'px-3.5 py-2.5',
      clickable ? 'cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/60' : '',
      active ? 'bg-blue-50 dark:bg-blue-900/20' : '',
      accent === 'accent' ? 'border-l-2 border-l-blue-500' : '',
      accent === 'success' ? 'border-l-2 border-l-green-500' : '',
    ]"
  >
    <slot name="start" />
    <div class="flex-1 min-w-0">
      <slot />
    </div>
    <slot name="end" />
    <slot name="actions" />
  </div>
</template>
