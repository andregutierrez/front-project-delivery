<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, watch, getCurrentInstance } from 'vue'
import CoreText from './CoreText.vue'
import { usePushReservation } from '../composables/usePushReservation'

/**
 * CoreToolkitDrawer — drawer fixed-positioned toggleável com:
 * - Handle vertical persistente (sempre visível quando fechado).
 * - Side toggle (right ↔ left) opcional.
 * - Atalhos: Ctrl/⌘+/ alterna, Esc fecha.
 * - Backdrop opcional.
 *
 * Anatomia agnóstica de domínio: header (slot), body (slot default),
 * footer (slot). O consumidor (PmToolkitPanel) preenche com catálogo + busca.
 */

const props = withDefaults(defineProps<{
  /** Estado aberto/fechado. */
  open: boolean
  /** Lado da viewport: 'right' (default) ou 'left'. */
  side?: 'right' | 'left'
  /** Largura em px (default 380). */
  width?: number
  /** Contagem mostrada no badge do handle quando fechado. */
  handleBadge?: number | string
  /** Label do handle (vertical writing). */
  handleLabel?: string
  /** Quando true, exibe backdrop atrás do drawer (foco em onboarding). Ignorado em modo push. */
  withBackdrop?: boolean
  /**
   * Modo de exibição:
   * - `push` (default): empurra o conteúdo (reserva espaço via CoreAppShell), sem backdrop.
   * - `overlay`: flutua sobre o conteúdo (comportamento clássico do toolkit).
   */
  mode?: 'overlay' | 'push'
  /** Quando true, permite inverter o lado via botão. */
  invertible?: boolean
  /** Habilita atalhos globais (Ctrl/⌘+/ + Esc). */
  hotkeys?: boolean
  /** Z-index do drawer. Handle = z - 1, backdrop = z - 10. */
  zIndex?: number
  /** Aria-labelledby do drawer (id do título). */
  ariaLabelledby?: string
}>(), {
  side: 'right',
  width: 380,
  withBackdrop: false,
  mode: 'push',
  invertible: true,
  hotkeys: true,
  zIndex: 150,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  'update:side': [side: 'right' | 'left']
}>()

function toggle() {
  emit('update:open', !props.open)
}

function close() {
  emit('update:open', false)
}

function invertSide() {
  emit('update:side', props.side === 'right' ? 'left' : 'right')
}

const handleStyle = computed(() => ({
  [props.side]: '0px',
  zIndex: props.zIndex - 1,
}))

const drawerStyle = computed(() => ({
  [props.side]: '0px',
  width: `${props.width}px`,
  zIndex: props.zIndex,
  transform: props.open ? 'translateX(0)' : (props.side === 'right' ? `translateX(${props.width}px)` : `translateX(-${props.width}px)`),
}))

const backdropStyle = computed(() => ({
  zIndex: props.zIndex - 10,
}))

// Modo push: reserva espaço no shell enquanto aberto; libera ao fechar/desmontar.
const { reserve, release } = usePushReservation()
const reservationId = `toolkit-${getCurrentInstance()?.uid ?? Math.random()}`
function syncReservation() {
  if (props.open && props.mode === 'push') reserve(reservationId, props.side, props.width)
  else release(reservationId)
}
watch(() => [props.open, props.mode, props.side, props.width], syncReservation, { immediate: true })
onBeforeUnmount(() => release(reservationId))

function onKeyDown(e: KeyboardEvent) {
  if (!props.hotkeys) return
  const isToggleCombo = (e.ctrlKey || e.metaKey) && e.key === '/'
  if (isToggleCombo) {
    e.preventDefault()
    toggle()
    return
  }
  if (props.open && e.key === 'Escape') {
    e.preventDefault()
    close()
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown)
  }
})
onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeyDown)
  }
})

watch(() => props.open, (next) => {
  // Foco volta para o handle ao fechar.
  if (!next && typeof document !== 'undefined') {
    const handle = document.querySelector('.core-toolkit-handle') as HTMLElement | null
    if (handle) handle.focus()
  }
})
</script>

<template>
  <Teleport to="body">
    <!-- Backdrop opcional (apenas em modo overlay) -->
    <div
      v-if="withBackdrop && open && mode === 'overlay'"
      class="core-toolkit-backdrop"
      :style="backdropStyle"
      @click="close"
    />

    <!-- Handle vertical (sempre visível quando fechado) -->
    <button
      v-show="!open"
      type="button"
      class="core-toolkit-handle"
      :class="`is-side-${side}`"
      :style="handleStyle"
      :aria-label="handleLabel ?? 'Abrir toolkit'"
      :aria-expanded="open"
      @click="toggle"
    >
      <span class="core-toolkit-handle-label">{{ handleLabel ?? 'Toolkit' }}</span>
      <span v-if="handleBadge !== undefined" class="core-toolkit-handle-badge">{{ handleBadge }}</span>
    </button>

    <!-- Drawer -->
    <aside
      class="core-toolkit-drawer"
      :class="[`is-side-${side}`, open ? 'is-open' : 'is-closed']"
      :style="drawerStyle"
      :aria-hidden="!open"
      :aria-labelledby="ariaLabelledby"
      role="dialog"
    >
      <header class="core-toolkit-header">
        <slot name="header">
          <CoreText variant="caption" weight="semibold">Toolkit</CoreText>
        </slot>
        <span class="core-toolkit-header-actions">
          <button
            v-if="invertible"
            type="button"
            class="core-toolkit-header-btn"
            :aria-label="`Mover drawer para a ${side === 'right' ? 'esquerda' : 'direita'}`"
            @click="invertSide"
          >⇄</button>
          <button
            type="button"
            class="core-toolkit-header-btn"
            aria-label="Fechar toolkit"
            @click="close"
          >×</button>
        </span>
      </header>

      <div class="core-toolkit-body">
        <slot />
      </div>

      <footer v-if="$slots.footer" class="core-toolkit-footer">
        <slot name="footer" />
      </footer>
    </aside>
  </Teleport>
</template>

<style scoped>
.core-toolkit-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 18, 16, 0.35);
  animation: core-toolkit-fade-in 0.15s ease forwards;
}

.core-toolkit-handle {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 32px;
  min-height: 120px;
  padding: 10px 0;
  background: var(--core-surface, #fff);
  border: 1px solid var(--core-line, #E5E0D8);
  border-right: none;
  border-radius: 8px 0 0 8px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.core-toolkit-handle.is-side-left {
  border-right: 1px solid var(--core-line, #E5E0D8);
  border-left: none;
  border-radius: 0 8px 8px 0;
}
.core-toolkit-handle:hover {
  background: var(--core-paper, #FAF7F1);
  border-color: var(--core-500, #EA5520);
}
.core-toolkit-handle:focus-visible {
  outline: 2px solid var(--core-500);
  outline-offset: 2px;
}
.core-toolkit-handle-label {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-family: var(--core-font-mono, ui-monospace);
  font-size: 11px;
  letter-spacing: 0.05em;
  color: var(--core-ink-2, #3A332D);
  text-transform: uppercase;
}
.core-toolkit-handle-badge {
  font-family: var(--core-font-mono, ui-monospace);
  font-size: 10.5px;
  background: var(--core-500, #EA5520);
  color: #fff;
  border-radius: 99px;
  padding: 1px 6px;
  min-width: 18px;
  text-align: center;
}

.core-toolkit-drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background: var(--core-surface, #fff);
  box-shadow: 0 0 24px rgba(0, 0, 0, 0.08);
  transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.core-toolkit-drawer.is-side-right {
  border-left: 1px solid var(--core-line, #E5E0D8);
}
.core-toolkit-drawer.is-side-left {
  border-right: 1px solid var(--core-line, #E5E0D8);
}

.core-toolkit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--core-line, #E5E0D8);
  flex-shrink: 0;
}
.core-toolkit-header-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.core-toolkit-header-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  background: transparent;
  border: none;
  color: var(--core-ink-3, #6B635B);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}
.core-toolkit-header-btn:hover {
  background: var(--core-paper-2, #F3EFE7);
  color: var(--core-ink, #1A1714);
}
.core-toolkit-header-btn:focus-visible {
  outline: 2px solid var(--core-500);
  outline-offset: 2px;
}

.core-toolkit-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px;
}
.core-toolkit-footer {
  padding: 10px 16px;
  border-top: 1px solid var(--core-line, #E5E0D8);
  flex-shrink: 0;
}

@keyframes core-toolkit-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
