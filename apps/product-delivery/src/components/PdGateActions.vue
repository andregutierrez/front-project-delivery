<script setup lang="ts">
/**
 * PdGateActions — bloco de decisão do Gate A.
 * Textarea de justificativa + chips de motivo rápido + botões
 * Triar / Mesclar… / Parquear / Descartar. Regra: justificativa obrigatória
 * para tudo exceto Triar (toast de aviso quando falta).
 */
import {
  CoreStack, CoreCluster, CoreText, CoreTextarea, CoreButton, useToast,
} from '@andregutierrez/core-ui'
import type { SinalEstado } from '@/types'

const props = withDefaults(defineProps<{
  chips?: string[]
  pular?: boolean
  keyboardHints?: boolean
}>(), {
  chips: () => ['sem recorrência', 'fora do escopo', 'duplicata', 'sem janela no trimestre'],
  pular: false,
  keyboardHints: false,
})

const motivo = defineModel<string>('motivo', { default: '' })

const emit = defineEmits<{
  decide: [acao: SinalEstado, motivo: string]
  mesclar: []
  pular: []
}>()

const toast = useToast()

function addChip(m: string) {
  motivo.value = motivo.value ? motivo.value + '; ' + m : m
}

function decidir(acao: SinalEstado) {
  const m = motivo.value.trim()
  if (acao !== 'triado' && !m) {
    toast.warning('⚠ Justificativa obrigatória.')
    return
  }
  emit('decide', acao, m)
}
</script>

<template>
  <CoreStack gap="xs">
    <CoreText variant="overline" tone="subtle">
      Justificativa (obrigatória p/ mesclar · parquear · descartar)
    </CoreText>
    <CoreCluster v-if="props.chips.length" gap="xs">
      <CoreButton v-for="m in props.chips" :key="m" variant="subtle" size="xs" @click="addChip(m)">
        {{ m }}
      </CoreButton>
    </CoreCluster>
    <CoreTextarea v-model="motivo" :rows="2" placeholder="Por quê…" />
    <CoreCluster gap="xs" align="center">
      <CoreButton variant="primary" size="sm" @click="decidir('triado')">Triar</CoreButton>
      <CoreButton variant="ai-subtle" size="sm" @click="emit('mesclar')">Mesclar…</CoreButton>
      <CoreButton variant="secondary" size="sm" @click="decidir('parqueado')">Parquear</CoreButton>
      <CoreButton variant="ghost" size="sm" @click="decidir('descartado')">Descartar</CoreButton>
      <span class="flex-1" />
      <CoreText v-if="keyboardHints" variant="mono" tone="subtle" as="span" class="!text-2xs">teclas T·M·P·D</CoreText>
      <CoreButton v-if="pular" variant="ghost" size="sm" @click="emit('pular')">Pular →</CoreButton>
    </CoreCluster>
  </CoreStack>
</template>
