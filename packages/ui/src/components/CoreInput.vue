<script setup lang="ts">
import { computed, useId } from 'vue'
import CoreIcon from './CoreIcon.vue'

type Size = 'sm' | 'md' | 'lg'

const props = withDefaults(defineProps<{
  modelValue?: string | number | null
  type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url' | 'date' | 'time'
  size?: Size
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
  iconLeft?: string
  iconRight?: string
  prefix?: string
  suffix?: string
  ariaLabel?: string
  id?: string
  name?: string
  min?: number | string
  max?: number | string
  step?: number | string
  autocomplete?: string
}>(), {
  type: 'text',
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: string | number]
  focus: [e: FocusEvent]
  blur: [e: FocusEvent]
  enter: [e: KeyboardEvent]
}>()

const uid = useId()
const inputId = computed(() => props.id ?? uid)

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'h-7 text-xs px-2'
    case 'lg': return 'h-10 text-md px-3'
    default: return 'h-8 text-sm px-2.5'
  }
})

const wrapperClass = computed(() => [
  'inline-flex items-center w-full rounded-md border bg-surface transition-colors duration-fast',
  props.invalid
    ? 'border-danger-500 focus-within:border-danger-700 focus-within:shadow-glow-danger'
    : 'border-line focus-within:border-brand-500 focus-within:shadow-glow',
  props.disabled ? 'opacity-50 cursor-not-allowed bg-paper-2' : '',
])

function onInput(e: Event) {
  const t = e.target as HTMLInputElement
  const v = props.type === 'number' ? (t.value === '' ? '' : Number(t.value)) : t.value
  emit('update:modelValue', v as string | number)
}
</script>

<template>
  <span :class="wrapperClass">
    <span v-if="iconLeft" class="pl-2 text-ink-3 inline-flex items-center">
      <CoreIcon :name="iconLeft" :size="14" />
    </span>
    <span v-if="prefix" class="pl-2 text-ink-3 font-mono text-xs">{{ prefix }}</span>
    <input
      :id="inputId"
      :name="name"
      :type="type"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-label="ariaLabel"
      :aria-invalid="invalid"
      :min="min"
      :max="max"
      :step="step"
      :autocomplete="autocomplete"
      :class="['flex-1 bg-transparent outline-none border-0 text-ink placeholder:text-ink-4 w-full', sizeClass]"
      @input="onInput"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
      @keydown.enter="emit('enter', $event)"
    />
    <span v-if="suffix" class="pr-2 text-ink-3 font-mono text-xs">{{ suffix }}</span>
    <span v-if="iconRight" class="pr-2 text-ink-3 inline-flex items-center">
      <CoreIcon :name="iconRight" :size="14" />
    </span>
  </span>
</template>
