<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  content: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
}>(), {
  side: 'top',
  delay: 250,
})

const show = ref(false)
let t: ReturnType<typeof setTimeout> | null = null

function open() {
  if (t) clearTimeout(t)
  t = setTimeout(() => { show.value = true }, props.delay)
}
function close() {
  if (t) clearTimeout(t)
  show.value = false
}
</script>

<template>
  <span
    class="relative inline-flex"
    @mouseenter="open"
    @mouseleave="close"
    @focusin="open"
    @focusout="close"
  >
    <slot />
    <Transition
      enter-active-class="transition-opacity duration-fast"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-fast"
      leave-to-class="opacity-0"
    >
      <span
        v-if="show"
        :class="[
          'pointer-events-none absolute z-[700] whitespace-nowrap rounded-sm bg-ink text-paper text-2xs px-2 py-1 font-medium shadow-md',
          side === 'top' ? 'bottom-full left-1/2 -translate-x-1/2 mb-1.5' : '',
          side === 'bottom' ? 'top-full left-1/2 -translate-x-1/2 mt-1.5' : '',
          side === 'left' ? 'right-full top-1/2 -translate-y-1/2 mr-1.5' : '',
          side === 'right' ? 'left-full top-1/2 -translate-y-1/2 ml-1.5' : '',
        ]"
        role="tooltip"
      >{{ content }}</span>
    </Transition>
  </span>
</template>
