<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type ViewSwitcherOption = {
  value: string
  label: string
  icon?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  modelValue: string
  options: ViewSwitcherOption[]
  size?: 'sm' | 'md'
  ariaLabel?: string
}>(), {
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: string]
  change: [v: string]
}>()

const sizeClass = computed(() => props.size === 'sm' ? 'h-7 text-2xs px-2.5' : 'h-8 text-xs px-3')
const iconSize = computed(() => props.size === 'sm' ? 13 : 14)

function select(opt: ViewSwitcherOption) {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-md border border-line bg-paper-2 p-0.5"
    role="tablist"
    :aria-label="ariaLabel"
  >
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === opt.value"
      :aria-disabled="opt.disabled || undefined"
      :class="[
        'inline-flex items-center gap-1.5 rounded-sm transition-colors duration-fast font-medium',
        sizeClass,
        modelValue === opt.value
          ? 'bg-surface text-ink border border-line shadow-sm'
          : opt.disabled
            ? 'text-ink-4 cursor-not-allowed'
            : 'text-ink-3 hover:text-ink'
      ]"
      @click="select(opt)"
    >
      <CoreIcon v-if="opt.icon" :name="opt.icon" :size="iconSize" />
      <span>{{ opt.label }}</span>
    </button>
  </span>
</template>
