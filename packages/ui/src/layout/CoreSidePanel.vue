<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import CoreButton from '../components/CoreButton.vue'
import CoreIcon from '../components/CoreIcon.vue'

type Side = 'left' | 'right'

const props = withDefaults(defineProps<{
  modelValue: boolean
  side?: Side
  width?: number
  minWidth?: number
  maxWidth?: number
  collapsedWidth?: number
  resizable?: boolean
  overlayBelow?: number
  /**
   * Modo de exibição:
   * - `push` (default): ocupa o fluxo e empurra o conteúdo. Em viewport
   *   estreita (< `overlayBelow`) cai para overlay automaticamente.
   * - `overlay`: flutua sobre o conteúdo com backdrop, independente da viewport.
   */
  mode?: 'overlay' | 'push'
  title?: string
  collapsedAriaLabel?: string
  icon?: string
}>(), {
  side: 'right',
  width: 380,
  minWidth: 280,
  maxWidth: 640,
  collapsedWidth: 36,
  resizable: true,
  overlayBelow: 1024,
  mode: 'push',
  collapsedAriaLabel: 'Expandir painel',
  icon: 'Sparkles',
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  'update:width': [w: number]
}>()

const internalWidth = ref(props.width)
watch(() => props.width, w => { internalWidth.value = w })

const viewportWidth = ref(typeof window === 'undefined' ? 1440 : window.innerWidth)
function onResize() { viewportWidth.value = window.innerWidth }
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))

const isOverlay = computed(() =>
  props.mode === 'overlay' ? true : viewportWidth.value < props.overlayBelow,
)
const isOpen = computed(() => props.modelValue)

const expandedStyle = computed(() => ({ width: `${internalWidth.value}px` }))
const collapsedStyle = computed(() => ({ width: `${props.collapsedWidth}px` }))

const sideBorderClass = computed(() => props.side === 'right' ? 'border-l' : 'border-r')

function open() { emit('update:modelValue', true) }
function close() { emit('update:modelValue', false) }
function toggle() { emit('update:modelValue', !props.modelValue) }

defineExpose({ open, close, toggle })

const dragging = ref(false)
const dragStartX = ref(0)
const dragStartWidth = ref(0)

function startDrag(e: PointerEvent) {
  if (!props.resizable || !isOpen.value) return
  dragging.value = true
  dragStartX.value = e.clientX
  dragStartWidth.value = internalWidth.value
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  e.preventDefault()
}
function onDrag(e: PointerEvent) {
  if (!dragging.value) return
  const dx = e.clientX - dragStartX.value
  const delta = props.side === 'right' ? -dx : dx
  let next = dragStartWidth.value + delta
  next = Math.max(props.minWidth, Math.min(props.maxWidth, next))
  internalWidth.value = next
}
function endDrag(e: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
  emit('update:width', internalWidth.value)
}

function onKeydown(e: KeyboardEvent) {
  if (isOverlay.value && isOpen.value && e.key === 'Escape') {
    close()
  }
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport v-if="isOverlay && isOpen" to="body">
    <div
      class="fixed inset-0 z-[399] bg-ink/30"
      aria-hidden="true"
      @click="close"
    />
  </Teleport>
  <aside
    id="ai-chat-panel"
    :class="[
      'flex flex-col flex-shrink-0 bg-surface text-ink',
      sideBorderClass,
      'border-line',
      isOverlay && isOpen
        ? 'fixed top-0 bottom-0 z-[400] shadow-xl'
        : 'relative h-full',
      isOverlay && isOpen ? (side === 'right' ? 'right-0' : 'left-0') : '',
      'transition-[width] duration-base ease-core-out',
    ]"
    :style="isOpen ? { ...expandedStyle, minWidth: expandedStyle.width } : { ...collapsedStyle, minWidth: collapsedStyle.width }"
    role="complementary"
    :aria-label="title ?? 'Painel lateral'"
    :aria-expanded="isOpen"
  >
    <div
      v-if="resizable && isOpen && !isOverlay"
      :class="[
        'absolute top-0 bottom-0 w-1 cursor-col-resize hover:bg-brand-300/40 active:bg-brand-500/60',
        side === 'right' ? 'left-0 -translate-x-1/2' : 'right-0 translate-x-1/2',
      ]"
      role="separator"
      aria-orientation="vertical"
      @pointerdown="startDrag"
      @pointermove="onDrag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    />

    <template v-if="!isOpen">
      <button
        type="button"
        class="w-full h-full flex flex-col items-center gap-2 py-3 outline-none hover:bg-paper-2 focus-visible:bg-paper-2 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
        :aria-label="collapsedAriaLabel"
        :aria-expanded="false"
        @click="open"
      >
        <CoreIcon :name="icon" :size="16" class="text-ai-500" />
        <slot name="collapsedIndicator" />
      </button>
    </template>

    <template v-else>
      <header v-if="$slots.header || title" class="flex-shrink-0 flex items-center justify-between gap-2 px-3 h-12 border-b border-line">
        <div class="min-w-0 flex-1 flex items-center gap-2">
          <slot name="header">
            <CoreIcon :name="icon" :size="14" class="text-ai-500" />
            <span class="text-sm font-semibold text-ink truncate">{{ title }}</span>
          </slot>
        </div>
        <CoreButton variant="ghost" size="sm" icon-only="PanelRightClose" aria-label="Recolher painel" @click="close" />
      </header>
      <div class="flex-1 min-h-0 overflow-hidden">
        <slot />
      </div>
      <footer v-if="$slots.footer" class="flex-shrink-0 border-t border-line">
        <slot name="footer" />
      </footer>
    </template>
  </aside>
</template>
