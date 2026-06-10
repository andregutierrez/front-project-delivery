<script setup lang="ts">
import { computed, useId } from 'vue'
import CoreIcon from './CoreIcon.vue'

const props = withDefaults(defineProps<{
  modelValue?: boolean
  label?: string
  disabled?: boolean
  indeterminate?: boolean
  id?: string
  size?: 'sm' | 'md'
}>(), {
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
}>()

const uid = useId()
const inputId = computed(() => props.id ?? uid)

const boxSize = computed(() => props.size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4')
const iconSize = computed(() => props.size === 'sm' ? 10 : 12)

function onChange(e: Event) {
  const t = e.target as HTMLInputElement
  emit('update:modelValue', t.checked)
}
</script>

<template>
  <label
    :for="inputId"
    :class="['inline-flex items-center gap-2 cursor-pointer select-none', disabled ? 'opacity-50 cursor-not-allowed' : '']"
  >
    <span class="relative inline-flex">
      <input
        :id="inputId"
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled"
        class="peer sr-only"
        @change="onChange"
      />
      <span
        :class="[
          'inline-flex items-center justify-center rounded-xs border transition-colors duration-fast',
          boxSize,
          modelValue || indeterminate
            ? 'bg-brand-500 border-brand-500 text-white'
            : 'bg-surface border-line peer-hover:border-ink-4',
          'peer-focus-visible:shadow-glow',
        ]"
      >
        <CoreIcon v-if="indeterminate" name="Minus" :size="iconSize" />
        <CoreIcon v-else-if="modelValue" name="Check" :size="iconSize" />
      </span>
    </span>
    <span v-if="label || $slots.default" class="text-sm text-ink">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
