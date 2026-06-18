<script setup lang="ts">
/**
 * PdEspinhaMaturidade — rail vertical com as sub-etapas do tema e um gauge por
 * etapa. Estados: done (verde) · doing (laranja) · todo (cinza) · gate (âmbar) ·
 * skip (rota curta — esmaecida). Clicável quando a etapa tem rota.
 */
import { CorePanel, CoreProgress, CoreCluster, CoreText } from '@andregutierrez/core-ui'

export interface EspinhaStep {
  key: string
  label: string
  value: number
  state: 'done' | 'doing' | 'todo' | 'gate' | 'skip'
  etapa?: string
}

defineProps<{ steps: EspinhaStep[] }>()
const emit = defineEmits<{ select: [etapa: string] }>()

const TONE = { done: 'success', doing: 'brand', gate: 'warning', skip: 'neutral', todo: 'neutral' } as const
const DOT = {
  done: 'bg-success-500', doing: 'bg-brand-500', gate: 'bg-warning-500',
  skip: 'bg-transparent border border-dashed border-ink-4', todo: 'bg-ink-5',
} as const

function meta(s: EspinhaStep): string {
  if (s.state === 'skip') return 'pulada'
  if (s.state === 'gate') return 'gate'
  return s.value + '%'
}
function go(s: EspinhaStep) {
  if (s.etapa) emit('select', s.etapa)
}
</script>

<template>
  <CorePanel icon="Activity" title="Maturidade" padding="none">
    <article
      v-for="s in steps"
      :key="s.key"
      :class="[
        'flex flex-col gap-1 px-3 py-2 border-b border-line-2 last:border-b-0',
        s.state === 'skip' ? 'opacity-50' : '',
        s.etapa ? 'cursor-pointer hover:bg-row-hover' : '',
      ]"
      @click="go(s)"
    >
      <CoreCluster gap="xs" align="center">
        <span :class="['w-2 h-2 rounded-full shrink-0', DOT[s.state]]" />
        <CoreText variant="caption" weight="semibold" as="span">{{ s.label }}</CoreText>
        <span class="flex-1" />
        <CoreText variant="mono" tone="subtle" as="span" class="!text-2xs">{{ meta(s) }}</CoreText>
      </CoreCluster>
      <CoreProgress :value="s.value" :tone="TONE[s.state]" size="xs" />
    </article>
  </CorePanel>
</template>
