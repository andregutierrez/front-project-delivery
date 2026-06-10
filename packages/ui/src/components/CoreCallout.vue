<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

const props = withDefaults(defineProps<{
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'ai' | 'neutral'
  title?: string
  icon?: string
  dismissible?: boolean
}>(), {
  tone: 'info',
})

const emit = defineEmits<{
  dismiss: []
}>()

const cls = computed(() => {
  switch (props.tone) {
    case 'success': return 'bg-success-50 border-l-success-500 text-success-700'
    case 'warning': return 'bg-warning-50 border-l-warning-500 text-warning-700'
    case 'danger': return 'bg-danger-50 border-l-danger-500 text-danger-700'
    case 'ai': return 'bg-ai-50 border-l-ai-500 text-ai-700'
    case 'neutral': return 'bg-paper-2 border-l-ink-3 text-ink-2'
    default: return 'bg-info-50 border-l-info-500 text-info-700'
  }
})

const defaultIcon = computed(() => {
  if (props.icon) return props.icon
  switch (props.tone) {
    case 'success': return 'CircleCheck'
    case 'warning': return 'TriangleAlert'
    case 'danger': return 'CircleX'
    case 'ai': return 'Sparkles'
    case 'neutral': return 'Info'
    default: return 'Info'
  }
})
</script>

<template>
  <div :class="['rounded-md border-l-2 p-3 flex items-start gap-3', cls]" role="status">
    <CoreIcon :name="defaultIcon" :size="16" class="flex-shrink-0 mt-0.5" />
    <div class="flex-1 min-w-0 text-sm">
      <div v-if="title" class="font-semibold mb-0.5">{{ title }}</div>
      <slot />
    </div>
    <button v-if="dismissible" type="button" class="text-ink-4 hover:text-ink" aria-label="Fechar" @click="emit('dismiss')">
      <CoreIcon name="X" :size="14" />
    </button>
  </div>
</template>
