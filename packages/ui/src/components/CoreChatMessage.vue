<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type ChatRole = 'user' | 'assistant' | 'system'

const props = withDefaults(defineProps<{
  role: ChatRole
  content: string
  timestamp?: string | Date
  authorLabel?: string
  pending?: boolean
}>(), {
  pending: false,
})

const wrapperClass = computed(() => {
  if (props.role === 'user') return 'items-end'
  return 'items-start'
})

const bubbleClass = computed(() => {
  if (props.role === 'user') return 'bg-brand-500 text-white border-brand-500'
  if (props.role === 'system') return 'bg-paper-2 text-ink-2 border-line italic'
  return 'bg-surface text-ink border-line'
})

const iconName = computed(() => {
  if (props.role === 'user') return 'User'
  if (props.role === 'system') return 'Info'
  return 'Sparkles'
})

const iconTone = computed(() => {
  if (props.role === 'assistant') return 'text-ai-500'
  if (props.role === 'system') return 'text-ink-3'
  return 'text-ink-2'
})

const ts = computed(() => {
  if (!props.timestamp) return ''
  const d = props.timestamp instanceof Date ? props.timestamp : new Date(props.timestamp)
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
})
</script>

<template>
  <div :class="['flex flex-col gap-1 w-full', wrapperClass]">
    <div class="flex items-center gap-1.5 px-1 text-2xs text-ink-3">
      <CoreIcon :name="iconName" :size="11" :class="iconTone" />
      <span class="font-medium">{{ authorLabel ?? (role === 'user' ? 'Você' : role === 'assistant' ? 'IA' : 'Sistema') }}</span>
      <span v-if="ts" class="font-mono">· {{ ts }}</span>
    </div>
    <div
      :class="[
        'max-w-[92%] rounded-md border px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words',
        bubbleClass,
        pending ? 'opacity-70 animate-pulse' : '',
      ]"
      :aria-busy="pending"
    >
      <slot>{{ content }}</slot>
    </div>
    <div v-if="$slots.footer" class="px-1 text-2xs text-ink-3">
      <slot name="footer" />
    </div>
  </div>
</template>
