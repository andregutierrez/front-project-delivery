<script setup lang="ts">
/**
 * CoreFloatingTray — drawer flutuante com botão flutuante (FAB) e badge.
 *
 * Pattern v11: botão pequeno e discreto num canto fixo; click abre um
 * painel lateral overlay. Diferente de CoreToolkitDrawer (que tem handle
 * vertical lateral persistente) — aqui o trigger é um FAB com badge.
 *
 * Reusável para tray de IA, notificações, quick actions, etc.
 */
import { computed, onMounted, onBeforeUnmount, watch } from 'vue'
import CoreIcon from './CoreIcon.vue'
import CoreText from './CoreText.vue'

type Position = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
type Tone = 'ai' | 'brand' | 'neutral' | 'info' | 'warning' | 'danger' | 'success'

const props = withDefaults(defineProps<{
  modelValue: boolean
  /** Canto onde fica o FAB. Default `top-right`. */
  position?: Position
  /** Largura do painel em px (default 360). */
  width?: number
  /** Label exibido ao lado do ícone no trigger (e.g. "IA"). */
  triggerLabel?: string
  /** Ícone Lucide do trigger. */
  triggerIcon?: string
  /** Badge numérico/string ao lado do label (e.g. count de considerações). */
  triggerBadge?: number | string
  /** Tom do trigger. */
  triggerTone?: Tone
  /** Backdrop atrás do painel ao abrir. */
  withBackdrop?: boolean
  /** Habilita Esc para fechar. */
  hotkeys?: boolean
  /** z-index do painel. */
  zIndex?: number
  /** aria-labelledby do painel (id do título). */
  ariaLabelledby?: string
  /** Esconde o FAB (consumidor controla via slot trigger externo). */
  hideTrigger?: boolean
  /** Margin externo do FAB em px (default 16). */
  edgeOffset?: number
}>(), {
  position: 'top-right',
  width: 360,
  triggerIcon: 'Sparkles',
  triggerLabel: '',
  triggerTone: 'ai',
  withBackdrop: false,
  hotkeys: true,
  zIndex: 140,
  hideTrigger: false,
  edgeOffset: 16,
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
}>()

function open() { emit('update:modelValue', true) }
function close() { emit('update:modelValue', false) }
function toggle() { emit('update:modelValue', !props.modelValue) }

const isTop = computed(() => props.position.startsWith('top'))
const isRight = computed(() => props.position.endsWith('right'))

const triggerStyle = computed(() => {
  const s: Record<string, string> = {
    position: 'fixed',
    [isTop.value ? 'top' : 'bottom']: `${props.edgeOffset}px`,
    [isRight.value ? 'right' : 'left']: `${props.edgeOffset}px`,
    zIndex: String(props.zIndex - 1),
  }
  return s
})

const panelStyle = computed(() => {
  const s: Record<string, string> = {
    position: 'fixed',
    [isTop.value ? 'top' : 'bottom']: `${props.edgeOffset}px`,
    [isRight.value ? 'right' : 'left']: `${props.edgeOffset}px`,
    width: `${props.width}px`,
    maxHeight: `calc(100vh - ${props.edgeOffset * 2}px)`,
    zIndex: String(props.zIndex),
  }
  return s
})

const toneClass = computed(() => {
  switch (props.triggerTone) {
    case 'brand': return 'is-brand'
    case 'neutral': return 'is-neutral'
    case 'info': return 'is-info'
    case 'warning': return 'is-warning'
    case 'danger': return 'is-danger'
    case 'success': return 'is-success'
    default: return 'is-ai'
  }
})

function onKey(e: KeyboardEvent) {
  if (!props.hotkeys) return
  if (e.key === 'Escape' && props.modelValue) {
    e.stopPropagation()
    close()
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
})

watch(() => props.modelValue, isOpen => {
  if (isOpen) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <!-- Backdrop -->
    <div
      v-if="modelValue && withBackdrop"
      class="core-floating-backdrop"
      :style="{ zIndex: String(zIndex - 10) }"
      @click="close"
    />

    <!-- Trigger FAB -->
    <button
      v-if="!hideTrigger"
      v-show="!modelValue"
      type="button"
      class="core-floating-trigger"
      :class="toneClass"
      :style="triggerStyle"
      :aria-expanded="modelValue"
      :aria-label="triggerLabel ? `Abrir ${triggerLabel}` : 'Abrir tray'"
      @click="toggle"
    >
      <CoreIcon :name="triggerIcon" :size="14" />
      <span v-if="triggerLabel" class="core-floating-trigger-label">{{ triggerLabel }}</span>
      <span v-if="triggerBadge !== undefined" class="core-floating-trigger-badge">{{ triggerBadge }}</span>
    </button>

    <!-- Slot trigger override (consumidor controla aparência) -->
    <slot v-if="hideTrigger && !modelValue" name="trigger" :open="open" />

    <!-- Painel -->
    <aside
      v-show="modelValue"
      class="core-floating-panel"
      :class="[`is-${position}`, toneClass]"
      :style="panelStyle"
      :aria-hidden="!modelValue"
      :aria-labelledby="ariaLabelledby"
      role="dialog"
    >
      <header class="core-floating-header">
        <slot name="header">
          <CoreText variant="caption" weight="semibold">{{ triggerLabel || 'Painel' }}</CoreText>
        </slot>
        <button
          type="button"
          class="core-floating-close"
          aria-label="Fechar tray"
          @click="close"
        >×</button>
      </header>

      <div class="core-floating-body">
        <slot />
      </div>

      <footer v-if="$slots.footer" class="core-floating-footer">
        <slot name="footer" />
      </footer>
    </aside>
  </Teleport>
</template>

<style scoped>
.core-floating-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 18, 16, 0.25);
  animation: core-floating-fade-in 0.15s ease forwards;
}

.core-floating-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid var(--core-line, #E5E0D8);
  background: var(--core-surface, #fff);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  font-family: var(--core-font-sans, ui-sans-serif, system-ui);
  font-size: 12px;
  font-weight: 500;
  color: var(--core-ink-2, #3A332D);
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease, background-color 0.12s ease;
}
.core-floating-trigger:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}
.core-floating-trigger:focus-visible {
  outline: 2px solid var(--core-500, #E85D2F);
  outline-offset: 2px;
}
.core-floating-trigger.is-ai {
  border-color: var(--core-ai, #5B4FE9);
  color: var(--core-ai, #5B4FE9);
  background: var(--core-ai-tint, #F5F4FE);
}
.core-floating-trigger.is-brand {
  border-color: var(--core-500, #E85D2F);
  color: var(--core-500, #E85D2F);
}
.core-floating-trigger.is-info {
  border-color: var(--core-info, #2A6FDB);
  color: var(--core-info, #2A6FDB);
}
.core-floating-trigger.is-warning {
  border-color: var(--core-warn, #C97A12);
  color: var(--core-warn, #C97A12);
}
.core-floating-trigger.is-danger {
  border-color: var(--core-danger, #C44545);
  color: var(--core-danger, #C44545);
}
.core-floating-trigger.is-success {
  border-color: var(--core-ok, #2B8A4F);
  color: var(--core-ok, #2B8A4F);
}

.core-floating-trigger-label {
  font-weight: 600;
}
.core-floating-trigger-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: currentColor;
  color: var(--core-surface, #fff);
  font-family: var(--core-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 600;
}

.core-floating-panel {
  display: flex;
  flex-direction: column;
  background: var(--core-surface, #fff);
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
  overflow: hidden;
  animation: core-floating-slide-in 0.18s ease forwards;
}
.core-floating-panel.is-ai {
  border-color: var(--core-ai, #5B4FE9);
}

.core-floating-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: var(--core-paper-2, #F3EFE7);
  border-bottom: 1px solid var(--core-line, #E5E0D8);
}
.core-floating-panel.is-ai .core-floating-header {
  background: var(--core-ai-tint, #F5F4FE);
}
.core-floating-close {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--core-ink-3, #6B635B);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.12s ease;
}
.core-floating-close:hover {
  background: var(--core-row-hover, #FAF6F0);
  color: var(--core-ink, #1A1714);
}
.core-floating-close:focus-visible {
  outline: 2px solid var(--core-500, #E85D2F);
  outline-offset: 2px;
}

.core-floating-body {
  flex: 1;
  overflow: auto;
  padding: 14px;
}

.core-floating-footer {
  padding: 10px 14px;
  background: var(--core-paper-2, #F3EFE7);
  border-top: 1px solid var(--core-line, #E5E0D8);
}

@keyframes core-floating-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes core-floating-slide-in {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
