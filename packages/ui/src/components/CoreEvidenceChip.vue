<script setup lang="ts">
/**
 * CoreEvidenceChip — âncora de evidência inline dentro de texto corrido.
 *
 * Renderiza um chip azul-info com um rótulo e um código mono (ex.: QNT-004);
 * ao clicar, abre um CorePopover com a trilha da evidência: fonte → trecho
 * citado → confiança. Usado no "problema articulado" para tornar cada
 * afirmação rastreável sem sair do fluxo de leitura.
 *
 *   <CoreEvidenceChip label="73% das exportações falham" code="QNT-004"
 *     source="Telemetria · 90 dias" quote="…" confidence="confiança alta" />
 */
import CorePopover from './CorePopover.vue'

withDefaults(defineProps<{
  /** Texto exibido no corpo do chip (inline). */
  label: string
  /** Código mono da fonte (ex.: QNT-004, INT-012). */
  code?: string
  /** Fonte da evidência (linha de origem). */
  source?: string
  /** Trecho citado (renderizado em itálico). */
  quote?: string
  /** Rótulo de confiança (chip mono no rodapé). */
  confidence?: string
}>(), {})
</script>

<template>
  <CorePopover side="bottom" align="start" width="280px">
    <template #trigger>
      <button
        type="button"
        class="inline-flex items-baseline gap-1 px-1.5 mx-px rounded-md border border-info-50 bg-info-50 text-info-700 hover:border-info-500 cursor-pointer transition-colors"
        style="font: inherit"
      >
        <span>{{ label }}</span>
        <span v-if="code" class="font-mono text-2xs">{{ code }}</span>
      </button>
    </template>

    <div class="flex flex-col gap-1.5 p-3 text-xs leading-relaxed">
      <slot>
        <span v-if="code" class="font-semibold text-ink">Trilha · {{ code }}</span>
        <span v-if="source" class="text-ink-2">{{ source }}</span>
        <span v-if="quote" class="italic text-ink">“{{ quote }}”</span>
        <span
          v-if="confidence"
          class="self-start font-mono text-2xs text-info-700 bg-info-50 border border-info-50 rounded-sm px-1.5 py-px"
        >{{ confidence }}</span>
      </slot>
    </div>
  </CorePopover>
</template>
