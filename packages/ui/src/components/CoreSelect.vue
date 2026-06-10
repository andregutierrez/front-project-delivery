<script setup lang="ts">
import { computed, useId } from 'vue'
import CoreIcon from './CoreIcon.vue'

type Option = { value: string | number; label: string; disabled?: boolean }

const props = withDefaults(defineProps<{
  modelValue?: string | number | null
  options: Option[]
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  ariaLabel?: string
  id?: string
}>(), {
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: string | number | null]
  change: [v: string | number | null]
}>()

const uid = useId()
const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'h-7 text-xs px-2 pr-7'
    case 'lg': return 'h-10 text-md px-3 pr-9'
    default: return 'h-8 text-sm px-2.5 pr-8'
  }
})

function onChange(e: Event) {
  const t = e.target as HTMLSelectElement
  const v = t.value === '' ? null : t.value
  emit('update:modelValue', v)
  emit('change', v)
}
</script>

<template>
  <span class="relative inline-flex w-full items-center">
    <select
      :id="id ?? uid"
      :value="modelValue ?? ''"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-invalid="invalid"
      :class="[
        'appearance-none w-full rounded-md border bg-surface text-ink outline-none transition-colors duration-fast cursor-pointer',
        invalid ? 'border-danger-500 focus:border-danger-700 focus:shadow-glow-danger' : 'border-line focus:border-brand-500 focus:shadow-glow',
        disabled ? 'opacity-50 cursor-not-allowed bg-paper-2' : '',
        sizeClass,
      ]"
      @change="onChange"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value" :disabled="opt.disabled">{{ opt.label }}</option>
    </select>
    <span class="pointer-events-none absolute right-2 text-ink-3">
      <CoreIcon name="ChevronDown" :size="14" />
    </span>
  </span>
</template>
