<script setup lang="ts">
/**
 * PdTradeoffDialog — drawer de decisão de trade-off (ADR / conciliação).
 * Duas opções com prós/contras, escolha por radio (CoreSegmented) + racional
 * obrigatório; o botão de decidir só habilita com opção + racional (≥10 chars).
 * A decisão é um ato humano (peso visual + justificativa).
 */
import { computed, ref, watch } from 'vue'
import {
  CoreDrawer, CoreStack, CoreCluster, CoreText, CoreSegmented, CoreTextarea, CoreButton,
  CoreCallout, CoreBadge,
} from '@andregutierrez/core-ui'

export interface TradeoffOption { value: string; label: string; pros: string; contras: string }

const props = defineProps<{
  title: string
  code?: string
  options: TradeoffOption[]
  decideLabel?: string
  guarda?: string
}>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ decide: [value: string, racional: string] }>()

const escolha = ref('')
const racional = ref('')
watch(open, o => { if (o) { escolha.value = ''; racional.value = '' } })

const segOptions = computed(() => props.options.map(o => ({ value: o.value, label: o.label })))
const pronto = computed(() => !!escolha.value && racional.value.trim().length >= 10)

function decidir() {
  if (!pronto.value) return
  emit('decide', escolha.value, racional.value.trim())
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="title">
    <CoreStack gap="md">
      <CoreBadge v-if="code" tone="ai" size="xs">{{ code }} · proposto pelo agente</CoreBadge>

      <CoreStack v-for="o in options" :key="o.value" gap="xs">
        <CoreText variant="overline" tone="subtle">{{ o.label }}</CoreText>
        <CoreText variant="caption" tone="success" as="span">+ {{ o.pros }}</CoreText>
        <CoreText variant="caption" tone="danger" as="span">− {{ o.contras }}</CoreText>
      </CoreStack>

      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Sua escolha (assume o trade-off)</CoreText>
        <CoreSegmented v-model="escolha" :options="segOptions" tone="brand" />
      </CoreStack>

      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Racional (obrigatório)</CoreText>
        <CoreTextarea v-model="racional" :rows="2" placeholder="Por que esta opção…" />
      </CoreStack>

      <CoreCallout v-if="guarda" tone="warning">{{ guarda }}</CoreCallout>

      <CoreCluster gap="sm" align="center">
        <CoreButton variant="primary" size="md" :disabled="!pronto" @click="decidir">
          {{ decideLabel ?? 'Decidir (assume o trade-off)' }}
        </CoreButton>
        <CoreButton variant="ghost" size="md" @click="open = false">Devolver</CoreButton>
      </CoreCluster>
    </CoreStack>
  </CoreDrawer>
</template>
