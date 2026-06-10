<script setup lang="ts">
import { computed, watch, onUnmounted, getCurrentInstance } from 'vue'
import CoreButton from './CoreButton.vue'
import { usePushReservation } from '../composables/usePushReservation'

const props = withDefaults(defineProps<{
  modelValue: boolean
  side?: 'left' | 'right' | 'top' | 'bottom'
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  closable?: boolean
  /**
   * Modo de exibição:
   * - `push` (default): empurra o conteúdo (reserva espaço via CoreAppShell),
   *   sem backdrop e sem travar o scroll — deixa de ser modal.
   * - `overlay`: modal clássico com backdrop e scroll-lock.
   * Em push, só `side` horizontal (left/right) reserva espaço.
   */
  mode?: 'overlay' | 'push'
}>(), {
  side: 'right',
  size: 'md',
  closable: true,
  mode: 'push',
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
}>()

const PX: Record<NonNullable<typeof props.size>, number> = { sm: 320, md: 440, lg: 600, xl: 800 }

const isOverlay = computed(() => props.mode === 'overlay')

const sizeStyle = computed(() => {
  const w = `${PX[props.size]}px`
  if (props.side === 'left' || props.side === 'right') {
    // Em push, o drawer fica confinado à área principal (abaixo da topbar);
    // em overlay (modal) cobre a tela inteira a partir do topo.
    const top = isOverlay.value ? '0px' : 'var(--core-app-header-h, 0px)'
    return { width: w, top, bottom: '0px' }
  }
  return { height: w }
})

const positionClass = computed(() => {
  switch (props.side) {
    case 'left': return 'left-0 border-r'
    case 'top': return 'top-0 left-0 right-0 border-b'
    case 'bottom': return 'bottom-0 left-0 right-0 border-t'
    default: return 'right-0 border-l'
  }
})

const transitionClass = computed(() => {
  switch (props.side) {
    case 'left': return { from: '-translate-x-full', to: '-translate-x-full' }
    case 'top': return { from: '-translate-y-full', to: '-translate-y-full' }
    case 'bottom': return { from: 'translate-y-full', to: 'translate-y-full' }
    default: return { from: 'translate-x-full', to: 'translate-x-full' }
  }
})

function close() { emit('update:modelValue', false) }

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.closable) close()
}

// Modo push: reserva espaço (só horizontal) e não trava o scroll do body.
const { reserve, release } = usePushReservation()
const reservationId = `drawer-${getCurrentInstance()?.uid ?? Math.random()}`
function syncReservation() {
  const horizontal = props.side === 'left' || props.side === 'right'
  if (props.modelValue && props.mode === 'push' && horizontal) {
    reserve(reservationId, props.side as 'left' | 'right', PX[props.size])
  } else {
    release(reservationId)
  }
}

watch(() => props.modelValue, (open) => {
  if (open) {
    if (isOverlay.value) document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
  } else {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKey)
  }
}, { immediate: true })

watch(() => [props.modelValue, props.mode, props.side, props.size], syncReservation, { immediate: true })

onUnmounted(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKey)
  release(reservationId)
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
      <div v-if="modelValue && isOverlay" class="fixed inset-0 z-[500] bg-ink/30" @click="closable && close()" />
    </Transition>
    <Transition
      enter-active-class="transition-transform duration-base ease-core-out"
      :enter-from-class="transitionClass.from"
      leave-active-class="transition-transform duration-fast"
      :leave-to-class="transitionClass.to"
    >
      <aside
        v-if="modelValue"
        :class="['fixed z-[501] bg-surface border-line shadow-xl flex flex-col', positionClass]"
        :style="sizeStyle"
        :role="isOverlay ? 'dialog' : 'complementary'"
        :aria-modal="isOverlay ? 'true' : undefined"
      >
        <header v-if="title || $slots.header" class="flex items-center justify-between gap-3 px-5 py-3 border-b border-line">
          <h2 v-if="title" class="text-base font-semibold text-ink m-0">{{ title }}</h2>
          <slot name="header" />
          <CoreButton v-if="closable" variant="ghost" size="sm" icon-only="X" aria-label="Fechar" @click="close" />
        </header>
        <div class="flex-1 min-h-0 overflow-auto px-5 py-4">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="flex items-center justify-end gap-2 px-5 py-3 border-t border-line bg-paper-2">
          <slot name="footer" />
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>
