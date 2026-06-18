<script setup lang="ts">
import { computed } from 'vue'
import {
  CoreStack, CorePanel, CoreListRow, CoreCluster, CoreText, CoreBadge, CoreButton, CoreTextarea,
  CoreProgress, useToast,
} from '@andregutierrez/core-ui'
import PdSubHead from '@/components/PdSubHead.vue'
import { useTemaStore } from '@/store/tema'

const toast = useToast()
const tema = useTemaStore()

const probText = computed({
  get: () => tema.probText,
  set: (v: string) => tema.setProbText(v),
})

const triangulacao = [
  { k: 'convergência', tone: 'success' as const, t: 'Qual + Quant: limite real de 5MB e custo do retrabalho confirmados (INT-012 ↔ QNT-004).' },
  { k: 'tensão', tone: 'warning' as const, t: 'PF-03 (peça única) × Exportly aceita fracionado em clientes similares — testar no campo.' },
  { k: 'lacuna', tone: 'danger' as const, t: 'GAP-01/02 sem resposta → devolvidas à Qualitativa (roteiro v2).' },
]

function confirmar() {
  tema.confirmarSintese()
  toast.success('Problema confirmado (HITL) — é o problema, não um sintoma.')
}
function voltar() {
  toast.info('Loop disparado: lacunas devolvidas à coleta (Qualitativa).')
}
</script>

<template>
  <CoreStack gap="md">
    <PdSubHead title="Síntese" subtitle="Triangula as três frentes; articula o problema; detecta a lacuna que dispara o loop." />

    <CorePanel icon="GitMerge" title="Triangulação · triangulacao-de-evidencias" padding="none">
      <CoreListRow v-for="t in triangulacao" :key="t.k" flat>
        <template #start><CoreBadge :tone="t.tone" size="xs">{{ t.k }}</CoreBadge></template>
        <CoreText variant="caption" tone="default">{{ t.t }}</CoreText>
      </CoreListRow>
    </CorePanel>

    <CorePanel accent="brand" icon="Target" title="Problema articulado — edite" code="1–2 frases · evidência rastreável" padding="md">
      <CoreStack gap="sm">
        <CoreTextarea v-model="probText" :rows="3" />
        <CoreCluster gap="sm" align="center">
          <CoreProgress class="flex-1" :value="92" tone="success" />
          <CoreText variant="mono" tone="subtle" as="span">aferir-articulacao: 92% · 2 frases · evidências ligadas</CoreText>
        </CoreCluster>
        <CoreCluster gap="sm" align="center">
          <CoreBadge v-if="tema.sinteseOk" tone="success" size="sm">problema confirmado — Mesa liberada</CoreBadge>
          <CoreButton v-else variant="primary" size="sm" @click="confirmar">Confirmar: é o problema certo</CoreButton>
          <CoreButton variant="secondary" size="sm" @click="voltar">↩ Voltar à coleta</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CorePanel>
  </CoreStack>
</template>
