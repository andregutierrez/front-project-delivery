<script setup lang="ts">
import { computed } from 'vue'

export type LifecycleStepState = 'done' | 'current' | 'pending'

export interface LifecycleStep {
  /** Identificador único da etapa. */
  key: string
  /** Label visível (ex.: "Capturada"). */
  label: string
  /** Estado visual da etapa. */
  state: LifecycleStepState
  /** Subtexto opcional (ex.: "20 mai", "4 campos", "em andamento"). */
  hint?: string
}

const props = withDefaults(defineProps<{
  /** Lista de etapas — render como grid de N colunas chevron. */
  steps: LifecycleStep[]
  /** Quando true, clique nas etapas emite evento (revisita o estado da etapa). */
  clickable?: boolean
  /** Aria label do strip. */
  ariaLabel?: string
}>(), {
  clickable: false,
})

const emit = defineEmits<{
  'step-click': [key: string, step: LifecycleStep]
}>()

const cols = computed(() => `repeat(${props.steps.length}, minmax(0, 1fr))`)

function onClick(step: LifecycleStep) {
  if (!props.clickable) return
  emit('step-click', step.key, step)
}

function stepClasses(step: LifecycleStep, idx: number): string[] {
  const classes = ['core-lifecycle-step']
  classes.push(`is-${step.state}`)
  if (idx === 0) classes.push('is-first')
  if (idx === props.steps.length - 1) classes.push('is-last')
  if (props.clickable) classes.push('is-clickable')
  return classes
}
</script>

<template>
  <ol
    :aria-label="ariaLabel ?? 'Lifecycle'"
    class="core-lifecycle-strip"
    :style="{ gridTemplateColumns: cols }"
  >
    <li
      v-for="(step, idx) in steps"
      :key="step.key"
      :class="stepClasses(step, idx)"
      :role="clickable ? 'button' : undefined"
      :tabindex="clickable ? 0 : undefined"
      :aria-current="step.state === 'current' ? 'step' : undefined"
      @click="onClick(step)"
      @keydown.enter="onClick(step)"
      @keydown.space.prevent="onClick(step)"
    >
      <span class="core-lifecycle-label">{{ step.label }}</span>
      <span v-if="step.hint" class="core-lifecycle-hint">{{ step.hint }}</span>
    </li>
  </ol>
</template>

<style scoped>
.core-lifecycle-strip {
  display: grid;
  gap: 2px;
  list-style: none;
  padding: 0;
  margin: 0;
  width: 100%;
}

.core-lifecycle-step {
  --pad-x: 18px;
  --notch: 10px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  min-height: 36px;
  padding: 4px var(--pad-x);
  font-family: var(--core-font-sans, inherit);
  font-size: 11.5px;
  line-height: 1.2;
  letter-spacing: -0.005em;
  text-align: center;
  clip-path: polygon(
    0 0,
    calc(100% - var(--notch)) 0,
    100% 50%,
    calc(100% - var(--notch)) 100%,
    0 100%,
    var(--notch) 50%
  );
}

.core-lifecycle-step.is-first {
  clip-path: polygon(
    0 0,
    calc(100% - var(--notch)) 0,
    100% 50%,
    calc(100% - var(--notch)) 100%,
    0 100%
  );
}

.core-lifecycle-step.is-last {
  clip-path: polygon(
    0 0,
    100% 0,
    100% 100%,
    0 100%,
    var(--notch) 50%
  );
}

.core-lifecycle-step.is-done {
  background: var(--core-success-soft, #DFF1E2);
  color: var(--core-success-700, #1B5A2E);
}

.core-lifecycle-step.is-current {
  background: var(--core-500, #C7541D);
  color: #fff;
  font-weight: 600;
}

.core-lifecycle-step.is-pending {
  background: var(--core-paper-2, #F5F4F1);
  color: var(--core-ink-3, #6B6864);
}

.core-lifecycle-step.is-clickable {
  cursor: pointer;
  transition: filter 0.15s ease;
}

.core-lifecycle-step.is-clickable:hover {
  filter: brightness(0.96);
}

.core-lifecycle-step.is-clickable:focus-visible {
  outline: 2px solid var(--core-500);
  outline-offset: 2px;
}

.core-lifecycle-label {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.core-lifecycle-hint {
  font-size: 10.5px;
  font-family: var(--core-font-mono, ui-monospace);
  opacity: 0.85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
</style>
