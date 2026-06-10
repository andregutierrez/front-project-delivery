<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue'
import CoreIcon from './CoreIcon.vue'
import CoreButton from './CoreButton.vue'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  closable?: boolean
  hideHeader?: boolean
  hideFooter?: boolean
}>(), {
  size: 'md',
  closable: true,
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  close: []
}>()

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'max-w-md'
    case 'lg': return 'max-w-3xl'
    case 'xl': return 'max-w-5xl'
    default: return 'max-w-xl'
  }
})

function close() {
  emit('update:modelValue', false)
  emit('close')
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.closable) close()
}

watch(() => props.modelValue, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
  } else {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKey)
  }
}, { immediate: true })

onUnmounted(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-fast"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-fast"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm"
        @click.self="closable && close()"
      >
        <Transition
          enter-active-class="transition-all duration-base ease-core-out"
          enter-from-class="opacity-0 scale-95"
          leave-active-class="transition-all duration-fast"
          leave-to-class="opacity-0 scale-95"
          appear
        >
          <div
            v-if="modelValue"
            :class="['w-full rounded-lg bg-surface shadow-2xl flex flex-col max-h-[90vh]', sizeClass]"
            role="dialog"
            aria-modal="true"
          >
            <header v-if="!hideHeader" class="flex items-start justify-between gap-4 px-5 py-4 border-b border-line">
              <div class="min-w-0">
                <h2 v-if="title" class="text-base font-semibold text-ink m-0">{{ title }}</h2>
                <p v-if="description" class="text-sm text-ink-3 mt-1">{{ description }}</p>
                <slot name="header" />
              </div>
              <CoreButton v-if="closable" variant="ghost" size="sm" icon-only="X" aria-label="Fechar" @click="close" />
            </header>
            <div class="flex-1 min-h-0 overflow-auto px-5 py-4">
              <slot />
            </div>
            <footer v-if="!hideFooter && $slots.footer" class="flex items-center justify-end gap-2 px-5 py-3 border-t border-line bg-paper-2 rounded-b-lg">
              <slot name="footer" />
            </footer>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
