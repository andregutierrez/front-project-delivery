<script setup lang="ts">
import { computed } from 'vue'

export type MaturityLevel = 'L1' | 'L2' | 'L3'

const props = withDefaults(defineProps<{
  level: MaturityLevel
  /** Mostra o sufixo do nível (ex.: "L3 otimizada"). Default: false. */
  showLabel?: boolean
  /** Label customizado para acessibilidade (sobrescreve o default). */
  ariaLabel?: string
  /** Torna a pill clicável (cursor + hover). */
  interactive?: boolean
}>(), {
  showLabel: false,
  interactive: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const LEVEL_LABEL: Record<MaturityLevel, string> = {
  L1: 'inicial',
  L2: 'estabelecida',
  L3: 'otimizada',
}

const toneClass = computed(() => {
  switch (props.level) {
    case 'L1': return 'bg-warning-50 text-warning-700'
    case 'L2': return 'bg-info-50 text-info-700'
    case 'L3': return 'bg-success-50 text-success-700'
  }
})

const aria = computed(() => props.ariaLabel ?? `Maturidade ${props.level} — ${LEVEL_LABEL[props.level]}`)
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded-sm font-mono text-2xs px-1.5 py-px tracking-wide whitespace-nowrap',
      toneClass,
      interactive ? 'cursor-pointer hover:opacity-90' : '',
    ]"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    :aria-label="aria"
    @click="interactive && emit('click', $event)"
    @keydown.enter.prevent="interactive && emit('click', $event as unknown as MouseEvent)"
    @keydown.space.prevent="interactive && emit('click', $event as unknown as MouseEvent)"
  >
    <span>{{ level }}</span>
    <span v-if="showLabel" class="ml-1 normal-case font-sans">{{ LEVEL_LABEL[level] }}</span>
  </span>
</template>
