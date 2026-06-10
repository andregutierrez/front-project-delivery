<script setup lang="ts">
import {
  CoreStack, CorePanel, CoreListRow, CoreCluster, CoreText, CoreBadge, CoreButton, CoreProgress,
  useToast,
} from '@andregutierrez/core-ui'
import PdSubHead from '@/components/PdSubHead.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import { useTemaStore } from '@/store/tema'
import { useColecao } from '@/composables/useColecao'

const toast = useToast()
const tema = useTemaStore()
const pquantCol = useColecao('pquant')
const datasetsCol = useColecao('datasets')

const segmentos = [
  { s: 'Operações', v: 81 },
  { s: 'Financeiro', v: 64 },
  { s: 'Auditoria externa', v: 77 },
]

function confirmar() {
  tema.confirmarDimensionamento()
  toast.success('Dimensionamento confirmado (HITL).')
}
</script>

<template>
  <CoreStack gap="md">
    <PdSubHead title="Análise Quantitativa" subtitle="Perguntas mensuráveis derivadas do qualitativo; os dados confirmam ou refutam." />

    <PdColecaoIA
      title="Perguntas quantificáveis" icon="Hash" :count="tema.pquant.length"
      :suggestions="pquantCol.suggestions.value" :fields="pquantCol.fields" :messages="pquantCol.messages.value"
      :sending="pquantCol.sending.value" :info-description="pquantCol.info"
      @accept="pquantCol.aceitar" @dismiss="pquantCol.descartar" @accept-all="pquantCol.aceitarTodas"
      @add="pquantCol.adicionar" @ask="pquantCol.perguntar"
    >
      <CoreListRow v-for="(p, i) in tema.pquant" :key="i" flat>
        <CoreStack gap="none">
          <CoreText variant="body" weight="medium" as="span">{{ p.q }}</CoreText>
          <CoreText v-if="p.r" variant="mono" tone="success" as="span">→ {{ p.r }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge :tone="p.st === 'respondida' ? 'success' : 'neutral'" size="xs">{{ p.st }}</CoreBadge>
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <PdColecaoIA
      title="Datasets" icon="Database" :count="tema.datasets.length"
      :suggestions="datasetsCol.suggestions.value" :fields="datasetsCol.fields" :messages="datasetsCol.messages.value"
      :sending="datasetsCol.sending.value" :info-description="datasetsCol.info"
      @accept="datasetsCol.aceitar" @dismiss="datasetsCol.descartar" @accept-all="datasetsCol.aceitarTodas"
      @add="datasetsCol.adicionar" @ask="datasetsCol.perguntar"
    >
      <CoreListRow v-for="d in tema.datasets" :key="d.code" flat>
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ d.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreText variant="body" weight="medium" as="span">{{ d.t }}</CoreText>
          <CoreText variant="mono" tone="subtle" as="span">{{ d.n }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge v-if="d.st === 'coletado'" tone="success" size="xs">coletado</CoreBadge>
          <CoreButton v-else variant="secondary" size="sm" @click="tema.marcarColetado(d.code)">marcar coletado</CoreButton>
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <CorePanel accent="brand" icon="TrendingUp" title="Relatório · dimensionamento-de-padroes" code="gerado pelo agente" padding="md">
      <CoreStack gap="sm">
        <CoreCluster gap="xs" align="baseline">
          <CoreText variant="h3" as="span">73%</CoreText>
          <CoreText variant="body" tone="muted" as="span">das exportações &gt;5MB falham silenciosamente</CoreText>
        </CoreCluster>
        <CoreCluster v-for="seg in segmentos" :key="seg.s" gap="sm" align="center">
          <CoreText variant="caption" tone="muted" as="span" class="w-32 shrink-0">{{ seg.s }}</CoreText>
          <CoreProgress class="flex-1" :value="seg.v" tone="brand" />
          <CoreText variant="mono" weight="semibold" as="span">{{ seg.v }}%</CoreText>
        </CoreCluster>
        <CoreCluster gap="sm" align="center">
          <CoreText variant="caption" tone="muted">confronto: confirma o padrão qualitativo “confiança no envio”.</CoreText>
          <span class="flex-1" />
          <CoreBadge v-if="tema.dimConf" tone="success" size="sm">dimensionamento confirmado</CoreBadge>
          <CoreButton v-else variant="primary" size="sm" @click="confirmar">Confirmar dimensionamento</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CorePanel>
  </CoreStack>
</template>
