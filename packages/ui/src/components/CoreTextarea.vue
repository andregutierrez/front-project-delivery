<script setup lang="ts">
import { useId } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
  ariaLabel?: string
  id?: string
  autoresize?: boolean
}>(), {
  rows: 3,
})

const emit = defineEmits<{
  'update:modelValue': [v: string]
}>()

const uid = useId()

function onInput(e: Event) {
  const t = e.target as HTMLTextAreaElement
  emit('update:modelValue', t.value)
  if (props.autoresize) {
    t.style.height = 'auto'
    t.style.height = t.scrollHeight + 'px'
  }
}
</script>

<template>
  <textarea
    :id="id ?? uid"
    :value="modelValue ?? ''"
    :rows="rows"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :aria-label="ariaLabel"
    :aria-invalid="invalid"
    :class="[
      'block w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-4 outline-none transition-colors duration-fast resize-y',
      invalid ? 'border-danger-500 focus:border-danger-700 focus:shadow-glow-danger' : 'border-line focus:border-brand-500 focus:shadow-glow',
      disabled ? 'opacity-50 cursor-not-allowed bg-paper-2' : '',
    ]"
    @input="onInput"
  />
</template>
