<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: boolean
  label?: string
  disabled?: boolean
  tone?: 'brand' | 'ai' | 'success'
  size?: 'sm' | 'md'
  id?: string
}>(), {
  tone: 'brand',
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
}>()

const uid = useId()
const inputId = computed(() => props.id ?? uid)

const dim = computed(() => props.size === 'sm' ? { w: 28, h: 16, dot: 12, dx: 12 } : { w: 32, h: 18, dot: 14, dx: 14 })

const trackOn = computed(() => {
  switch (props.tone) {
    case 'ai': return 'bg-ai-500'
    case 'success': return 'bg-success-500'
    default: return 'bg-brand-500'
  }
})

function onChange(e: Event) {
  const t = e.target as HTMLInputElement
  emit('update:modelValue', t.checked)
}
</script>

<template>
  <label :for="inputId" :class="['inline-flex items-center gap-2 cursor-pointer select-none', disabled ? 'opacity-50 cursor-not-allowed' : '']">
    <input :id="inputId" type="checkbox" :checked="modelValue" :disabled="disabled" class="peer sr-only" @change="onChange" />
    <span
      :class="['relative inline-block rounded-full transition-colors duration-fast peer-focus-visible:shadow-glow', modelValue ? trackOn : 'bg-line']"
      :style="{ width: dim.w + 'px', height: dim.h + 'px' }"
    >
      <span
        class="absolute top-0.5 bg-white rounded-full shadow-xs transition-all duration-fast"
        :style="{ width: dim.dot + 'px', height: dim.dot + 'px', left: (modelValue ? dim.dx : 2) + 'px' }"
      />
    </span>
    <span v-if="label || $slots.default || $slots.aboveLabel" class="inline-flex flex-col leading-tight">
      <span v-if="$slots.aboveLabel" class="text-2xs uppercase tracking-wider text-ink-3 font-medium">
        <slot name="aboveLabel" />
      </span>
      <span class="text-sm text-ink font-medium">
        <slot>{{ label }}</slot>
      </span>
    </span>
  </label>
</template>
