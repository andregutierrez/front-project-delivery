<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

type Tone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'
type Size = 'sm' | 'md'

const props = withDefaults(defineProps<{
  tone?: Tone
  size?: Size
  icon?: string
  iconRight?: string
  removable?: boolean
  selected?: boolean
  interactive?: boolean
}>(), {
  tone: 'neutral',
  size: 'md',
  removable: false,
  selected: false,
  interactive: false,
})

const emit = defineEmits<{
  remove: [event: MouseEvent]
  click: [event: MouseEvent]
}>()

const sizeClass = computed(() => props.size === 'sm' ? 'h-6 px-2 text-xs gap-1' : 'h-7 px-2.5 text-sm gap-1.5')

const toneClass = computed(() => {
  const base = props.selected ? 'border-2' : 'border'
  switch (props.tone) {
    case 'brand': return `${base} bg-brand-50 text-brand-700 border-brand-200`
    case 'ai': return `${base} bg-ai-50 text-ai-700 border-ai-200`
    case 'success': return `${base} bg-success-50 text-success-700 border-success-50`
    case 'warning': return `${base} bg-warning-50 text-warning-700 border-warning-50`
    case 'danger': return `${base} bg-danger-50 text-danger-700 border-danger-50`
    case 'info': return `${base} bg-info-50 text-info-700 border-info-50`
    default: return `${base} bg-paper-2 text-ink-2 border-line-2`
  }
})

const iconSize = computed(() => props.size === 'sm' ? 11 : 13)
</script>

<template>
  <span
    :class="['inline-flex items-center rounded-full whitespace-nowrap font-medium', sizeClass, toneClass, interactive ? 'cursor-pointer hover:opacity-90' : '']"
    :tabindex="interactive ? 0 : undefined"
    @click="interactive && emit('click', $event)"
  >
    <CoreIcon v-if="icon" :name="icon" :size="iconSize" />
    <slot />
    <CoreIcon v-if="iconRight && !removable" :name="iconRight" :size="iconSize" />
    <button
      v-if="removable"
      type="button"
      class="ml-0.5 inline-flex items-center justify-center rounded-full hover:bg-ink/10 transition-colors"
      :aria-label="'Remover'"
      @click.stop="emit('remove', $event)"
    >
      <CoreIcon name="X" :size="iconSize" />
    </button>
  </span>
</template>
