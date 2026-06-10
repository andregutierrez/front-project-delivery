<script setup lang="ts">
import { computed } from 'vue'

type Option = { value: string | number; label: string; icon?: string }

const props = withDefaults(defineProps<{
  modelValue: string | number
  options: Option[]
  size?: 'sm' | 'md'
  tone?: 'brand' | 'ai' | 'neutral' | 'surface'
  ariaLabel?: string
}>(), {
  size: 'md',
  tone: 'brand',
})

const emit = defineEmits<{
  'update:modelValue': [v: string | number]
  change: [v: string | number]
}>()

const sizeClass = computed(() => props.size === 'sm' ? 'h-6 text-2xs' : 'h-7 text-xs')
const padClass = computed(() => props.size === 'sm' ? 'px-2' : 'px-2.5')

const activeBg = computed(() => {
  switch (props.tone) {
    case 'ai': return 'bg-ai-500 text-white'
    case 'neutral': return 'bg-ink text-paper'
    case 'surface': return 'bg-surface text-ink border border-line shadow-sm'
    default: return 'bg-brand-500 text-white'
  }
})

function select(v: string | number) {
  emit('update:modelValue', v)
  emit('change', v)
}
</script>

<template>
  <span :class="['inline-flex items-center rounded-md border border-line bg-paper-2 p-0.5 font-mono uppercase tracking-wider', sizeClass]" role="tablist" :aria-label="ariaLabel">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === opt.value"
      :class="['rounded-sm transition-colors duration-fast', sizeClass, padClass, modelValue === opt.value ? activeBg : 'text-ink-3 hover:text-ink']"
      @click="select(opt.value)"
    >{{ opt.label }}</button>
  </span>
</template>
