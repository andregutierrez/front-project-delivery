<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type TabItem = {
  value: string
  label: string
  icon?: string
  count?: number | string
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  modelValue: string
  items: TabItem[]
  variant?: 'underline' | 'pill' | 'segmented'
}>(), {
  variant: 'underline',
})

const emit = defineEmits<{
  'update:modelValue': [v: string]
  change: [v: string]
}>()

function select(v: string) {
  emit('update:modelValue', v)
  emit('change', v)
}

const wrapperClass = computed(() => {
  if (props.variant === 'segmented') return 'inline-flex rounded-md border border-line bg-paper-2 p-0.5 gap-0'
  if (props.variant === 'pill') return 'inline-flex gap-1'
  return 'flex items-center gap-0 border-b border-line'
})
</script>

<template>
  <div :class="wrapperClass" role="tablist">
    <button
      v-for="t in items"
      :key="t.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === t.value"
      :disabled="t.disabled"
      :class="[
        'inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-fast outline-none',
        variant === 'underline'
          ? (modelValue === t.value
              ? 'border-b-2 border-brand-500 text-ink px-3 py-2 -mb-px'
              : 'border-b-2 border-transparent text-ink-3 hover:text-ink px-3 py-2')
          : '',
        variant === 'pill'
          ? (modelValue === t.value
              ? 'bg-ink text-paper rounded-full px-3 py-1'
              : 'text-ink-2 hover:bg-paper-2 rounded-full px-3 py-1')
          : '',
        variant === 'segmented'
          ? (modelValue === t.value
              ? 'bg-surface text-ink shadow-xs rounded-sm px-2.5 py-1 text-xs'
              : 'text-ink-3 hover:text-ink rounded-sm px-2.5 py-1 text-xs')
          : '',
        t.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
      ]"
      @click="!t.disabled && select(t.value)"
    >
      <CoreIcon v-if="t.icon" :name="t.icon" :size="13" />
      <span>{{ t.label }}</span>
      <span v-if="t.count !== undefined" :class="[modelValue === t.value ? 'bg-brand-100 text-brand-700' : 'bg-paper-2 text-ink-3', 'inline-flex items-center justify-center px-1.5 rounded-full text-2xs font-mono min-w-[18px] h-4']">{{ t.count }}</span>
    </button>
  </div>
</template>
