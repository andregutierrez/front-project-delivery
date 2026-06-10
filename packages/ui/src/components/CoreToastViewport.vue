<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type Toast = {
  id: string
  title?: string
  description?: string
  tone?: 'success' | 'danger' | 'warning' | 'info' | 'ai' | 'neutral'
  duration?: number
  icon?: string
}

const toasts = ref<Toast[]>([])

let counter = 0
function add(t: Omit<Toast, 'id'>) {
  const id = String(++counter)
  toasts.value.push({ ...t, id })
  setTimeout(() => remove(id), t.duration ?? 3500)
}
function remove(id: string) {
  toasts.value = toasts.value.filter(t => t.id !== id)
}

function onEvt(e: Event) {
  const ce = e as CustomEvent<Omit<Toast, 'id'>>
  add(ce.detail)
}

onMounted(() => { window.addEventListener('core:toast', onEvt as EventListener) })
onUnmounted(() => { window.removeEventListener('core:toast', onEvt as EventListener) })

function toneIcon(tone?: Toast['tone']) {
  switch (tone) {
    case 'success': return 'CircleCheck'
    case 'danger': return 'CircleX'
    case 'warning': return 'TriangleAlert'
    case 'info': return 'Info'
    case 'ai': return 'Sparkles'
    default: return 'Bell'
  }
}
function toneClass(tone?: Toast['tone']) {
  switch (tone) {
    case 'success': return 'border-l-success-500'
    case 'danger': return 'border-l-danger-500'
    case 'warning': return 'border-l-warning-500'
    case 'info': return 'border-l-info-500'
    case 'ai': return 'border-l-ai-500'
    default: return 'border-l-ink-3'
  }
}
function iconColor(tone?: Toast['tone']) {
  switch (tone) {
    case 'success': return 'text-success-500'
    case 'danger': return 'text-danger-500'
    case 'warning': return 'text-warning-500'
    case 'info': return 'text-info-500'
    case 'ai': return 'text-ai-500'
    default: return 'text-ink-3'
  }
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-[600] flex flex-col gap-2 pointer-events-none">
      <TransitionGroup
        enter-active-class="transition-all duration-base ease-core-out"
        enter-from-class="opacity-0 translate-x-4"
        leave-active-class="transition-all duration-fast"
        leave-to-class="opacity-0 translate-x-4"
      >
        <div
          v-for="t in toasts"
          :key="t.id"
          :class="['pointer-events-auto min-w-[300px] max-w-[420px] bg-surface rounded-md border border-line border-l-4 shadow-lg flex items-start gap-3 p-3', toneClass(t.tone)]"
          role="status"
        >
          <span :class="['flex-shrink-0 mt-0.5', iconColor(t.tone)]">
            <CoreIcon :name="t.icon ?? toneIcon(t.tone)" :size="16" />
          </span>
          <div class="flex-1 min-w-0">
            <div v-if="t.title" class="text-sm font-semibold text-ink">{{ t.title }}</div>
            <div v-if="t.description" class="text-xs text-ink-2 mt-0.5">{{ t.description }}</div>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            class="text-ink-4 hover:text-ink"
            @click="remove(t.id)"
          >
            <CoreIcon name="X" :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
