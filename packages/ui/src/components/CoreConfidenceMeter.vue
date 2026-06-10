<script setup lang="ts">
/**
 * CoreConfidenceMeter — barra horizontal 0-100% com tons por threshold.
 *
 * Auto-detect de scale: valores ≤ 1 são tratados como fração (0.85 = 85%).
 * Thresholds default: `success ≥ 80`, `warning 60-79`, `danger < 60`.
 *
 * Reusável: confiança de IA, match scoring, NPS, qualquer escala 0-100%.
 */
import { computed } from 'vue'

export interface ConfidenceThresholds {
  /** Valor mínimo (inclusive) para tom `success`. */
  success: number
  /** Valor mínimo (inclusive) para tom `warning`. Abaixo = `danger`. */
  warning: number
}

type Tone = 'success' | 'warning' | 'danger'

const props = withDefaults(defineProps<{
  /** 0-1 ou 0-100; auto-detectado. */
  value: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  /** Default `{ success: 80, warning: 60 }` (em %). */
  thresholds?: ConfidenceThresholds
  /** Inverte semântica: valor baixo = melhor (raro). */
  inverted?: boolean
  ariaLabel?: string
}>(), {
  size: 'md',
  showLabel: true,
  inverted: false,
})

const DEFAULT_THRESHOLDS: ConfidenceThresholds = { success: 80, warning: 60 }

/** Normaliza pra 0-100. */
const pct = computed(() => {
  const v = props.value
  if (Number.isNaN(v) || !Number.isFinite(v)) return 0
  // Auto-detect: valores ≤ 1 (e ≥ 0) tratados como fração.
  const normalized = v >= 0 && v <= 1 ? v * 100 : v
  return Math.max(0, Math.min(100, Math.round(normalized)))
})

const thresholds = computed<ConfidenceThresholds>(() => props.thresholds ?? DEFAULT_THRESHOLDS)

const tone = computed<Tone>(() => {
  const v = pct.value
  const t = thresholds.value
  if (props.inverted) {
    if (v <= 100 - t.success) return 'success'
    if (v <= 100 - t.warning) return 'warning'
    return 'danger'
  }
  if (v >= t.success) return 'success'
  if (v >= t.warning) return 'warning'
  return 'danger'
})

const heightClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'is-size-sm'
    case 'lg': return 'is-size-lg'
    default: return 'is-size-md'
  }
})
</script>

<template>
  <div
    class="core-confidence-meter"
    :class="[heightClass, `is-tone-${tone}`]"
    role="progressbar"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="pct"
    :aria-label="ariaLabel ?? `Confiança ${pct}%`"
  >
    <div class="core-confidence-track">
      <div class="core-confidence-fill" :style="{ width: `${pct}%` }" />
    </div>
    <span v-if="showLabel" class="core-confidence-label">{{ pct }}%</span>
  </div>
</template>

<style scoped>
.core-confidence-meter {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.core-confidence-track {
  flex: 1;
  position: relative;
  background: var(--core-paper-2, #F3EFE7);
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 999px;
  overflow: hidden;
}
.is-size-sm .core-confidence-track { height: 6px; }
.is-size-md .core-confidence-track { height: 8px; }
.is-size-lg .core-confidence-track { height: 12px; }

.core-confidence-fill {
  height: 100%;
  border-radius: inherit;
  transition: width 0.18s ease, background-color 0.12s ease;
}
.is-tone-success .core-confidence-fill { background: var(--core-ok, #2B8A4F); }
.is-tone-warning .core-confidence-fill { background: var(--core-warn, #C97A12); }
.is-tone-danger  .core-confidence-fill { background: var(--core-danger, #C44545); }

.core-confidence-label {
  font-family: var(--core-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  min-width: 36px;
  text-align: right;
}
.is-tone-success .core-confidence-label { color: var(--core-ok, #2B8A4F); }
.is-tone-warning .core-confidence-label { color: var(--core-warn, #C97A12); }
.is-tone-danger  .core-confidence-label { color: var(--core-danger, #C44545); }
.is-size-lg .core-confidence-label { font-size: 13px; min-width: 44px; }
</style>
