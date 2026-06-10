<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

withDefaults(defineProps<{
  modelValue?: boolean
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  width?: string
}>(), {
  side: 'bottom',
  align: 'start',
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
}>()

const open = ref(false)
const wrapRef = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
  emit('update:modelValue', open.value)
}
function close() {
  open.value = false
  emit('update:modelValue', false)
}

function onDocClick(e: MouseEvent) {
  if (wrapRef.value && !wrapRef.value.contains(e.target as Node)) close()
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <span ref="wrapRef" class="relative inline-flex">
    <span @click="toggle">
      <slot name="trigger" :open="open" :toggle="toggle" />
    </span>
    <Transition
      enter-active-class="transition-all duration-fast ease-core-out"
      enter-from-class="opacity-0 -translate-y-1 scale-95"
      leave-active-class="transition-all duration-fast"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <div
        v-if="open"
        :class="[
          'absolute z-[400] rounded-md bg-surface border border-line shadow-lg',
          side === 'top' ? 'bottom-full mb-1' : '',
          side === 'bottom' ? 'top-full mt-1' : '',
          side === 'left' ? 'right-full mr-1 top-0' : '',
          side === 'right' ? 'left-full ml-1 top-0' : '',
          align === 'end' && (side === 'top' || side === 'bottom') ? 'right-0' : '',
          align === 'start' && (side === 'top' || side === 'bottom') ? 'left-0' : '',
          align === 'center' && (side === 'top' || side === 'bottom') ? 'left-1/2 -translate-x-1/2' : '',
        ]"
        :style="width ? { width } : undefined"
        role="dialog"
      >
        <slot :close="close" />
      </div>
    </Transition>
  </span>
</template>
