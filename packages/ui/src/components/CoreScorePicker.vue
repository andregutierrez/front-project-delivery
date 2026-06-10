<script setup lang="ts">
/**
 * CoreScorePicker — N botões mono `1..N` para escolher um score discreto.
 *
 * - `range`: número de opções (default 5). Aceita 3, 5, 7, 10.
 * - `inverted`: quando true, a paleta inverte (menor = melhor). Útil para
 *   dimensões "esforço", "incerteza", "custo" — o botão ativo cresce do
 *   `warn`/`danger` à medida que o score sobe.
 * - `size`: `sm` (28px) | `md` (32px) — default `md`.
 * - `disabled`: bloqueia interação (mantém ARIA + foco visível).
 *
 * Não emite no clique do botão já ativo (evita patches desnecessários).
 * Reusável fora de Discovery: RICE, WSJF, NPS, qualquer escala discreta.
 */
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: number | null
  range?: number
  inverted?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
  /** Label opcional pra acessibilidade (vai no aria-label do grupo). */
  ariaLabel?: string
}>(), {
  range: 5,
  inverted: false,
  disabled: false,
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: number]
}>()

const options = computed<number[]>(() =>
  Array.from({ length: Math.max(2, props.range) }, (_, i) => i + 1),
)

function pick(v: number) {
  if (props.disabled) return
  if (v === props.modelValue) return
  emit('update:modelValue', v)
}

const sizeClass = computed(() => props.size === 'sm' ? 'is-size-sm' : 'is-size-md')
</script>

<template>
  <div
    class="core-score-picker"
    :class="[sizeClass, { 'is-inverted': inverted, 'is-disabled': disabled }]"
    role="radiogroup"
    :aria-label="ariaLabel ?? 'Selecionar score'"
    :aria-disabled="disabled"
  >
    <button
      v-for="v in options"
      :key="v"
      type="button"
      class="core-score-btn"
      :class="{ 'is-active': v === modelValue }"
      :disabled="disabled"
      role="radio"
      :aria-checked="v === modelValue"
      :tabindex="v === modelValue || (modelValue == null && v === 1) ? 0 : -1"
      @click="pick(v)"
    >
      {{ v }}
    </button>
  </div>
</template>

<style scoped>
.core-score-picker {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.core-score-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: 1px solid var(--core-line, #E5E0D8);
  background: var(--core-surface, #fff);
  color: var(--core-ink-2, #3A332D);
  font-family: var(--core-font-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.core-score-picker.is-size-sm .core-score-btn {
  width: 26px;
  height: 26px;
  font-size: 11.5px;
  border-radius: 5px;
}

.core-score-btn:hover:not(:disabled) {
  background: var(--core-row-hover, #FAF6F0);
  border-color: var(--core-line-2, #EFEBE4);
}
.core-score-btn:focus-visible {
  outline: 2px solid var(--core-500, #E85D2F);
  outline-offset: 2px;
}

/* Estado ativo — paleta "maior é melhor" (default). */
.core-score-picker:not(.is-inverted) .core-score-btn.is-active {
  background: var(--core-ok-soft, #E6F5EC);
  border-color: var(--core-ok, #2B8A4F);
  color: var(--core-ok, #2B8A4F);
}

/* Inverted: 1=ok, 2=neutro, 3=warn, 4-5=danger.
   A intensidade cresce conforme o índice. */
.core-score-picker.is-inverted .core-score-btn.is-active {
  background: var(--core-warn-soft, #FCEFD9);
  border-color: var(--core-warn, #C97A12);
  color: var(--core-warn, #C97A12);
}
.core-score-picker.is-inverted .core-score-btn.is-active:nth-child(1) {
  background: var(--core-ok-soft, #E6F5EC);
  border-color: var(--core-ok, #2B8A4F);
  color: var(--core-ok, #2B8A4F);
}
.core-score-picker.is-inverted .core-score-btn.is-active:nth-child(2) {
  /* mantém warn-soft suave */
  background: var(--core-warn-soft, #FCEFD9);
  border-color: var(--core-warn, #C97A12);
  color: var(--core-warn, #C97A12);
  opacity: 0.85;
}
.core-score-picker.is-inverted .core-score-btn.is-active:nth-child(n+4) {
  background: var(--core-danger-soft, #FBE6E6);
  border-color: var(--core-danger, #C44545);
  color: var(--core-danger, #C44545);
}

.core-score-picker.is-disabled,
.core-score-btn:disabled {
  cursor: not-allowed;
}
.core-score-btn:disabled {
  opacity: 0.55;
}
</style>
