<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreViewSwitcher, CorePipelineStrip, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText,
  CoreBadge, CoreIcon, CoreCallout, useToast, type PipelineStage,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdChevron from '@/components/PdChevron.vue'
import PdLock from '@/components/PdLock.vue'
import { useFioStore } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'lista' | 'momento'>('lista')
const vistaOpcoes = [
  { value: 'lista', label: 'Lista', icon: 'List' },
  { value: 'momento', label: 'Por momento (A·B·C)', icon: 'Columns3' },
]

const baselines = computed(() => [
  {
    code: 'ARQ-001', t: 'Exportação de Relatórios PDF',
    estado: fio.baselineOk ? 'Baselinizado v1.0' : 'Em decisão', modo: 'Completo',
    sub: fio.baselineOk ? 'SPEC-001 v1.0 · baseline aplicada · fitness functions geradas' : 'SPEC-001 v1.0 · 4 componentes · 3 ADRs · agente guia-de-decisão ativo',
    baselinizado: fio.baselineOk, agente: !fio.baselineOk,
  },
  { code: 'ARQ-002', t: 'Painel de Filtros Avançados', estado: 'Em estruturação', modo: 'Enxuto', sub: 'SPEC-002 v0.3 · decomposição proposta aguardando confirmação do TL', baselinizado: false, agente: false },
  { code: 'ARQ-000', t: 'Auditoria & rastreabilidade', estado: 'Baselinizado v1.0', modo: '', sub: 'SPEC-003 · aplicado em F05 (INIT-001) · fitness functions geradas', baselinizado: true, agente: false },
])

const stages = computed<PipelineStage[]>(() => [
  { key: 'A', label: 'A · Estruturar', count: 1, subLabel: 'ARQ-002' },
  { key: 'B', label: 'B · Decidir', count: fio.baselineOk ? 0 : 1, subLabel: fio.baselineOk ? '—' : 'ARQ-001 · 3 ADRs' },
  { key: 'C', label: 'C · Validar', count: 0 },
  { key: 'base', label: 'Baselinizado', count: fio.baselineOk ? 2 : 1, archived: true },
])

function estadoTone(e: string) { return e.startsWith('Baselinizado') ? 'success' : e === 'Em decisão' ? 'ai' : 'warning' }
function abrir(code: string) {
  if (code === 'ARQ-001') router.push('/arquitetura/ARQ-001')
  else toast.info(`Protótipo acompanha a ARQ-001 — ${code} é ilustrativa.`)
}
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Tech Lead · F03 Arquitetura · padrão AI-first"
      title="Baselines de arquitetura"
      subtitle="Agentes propõem, estruturam e verificam; o TL decide — fronteiras, trade-offs e baseline. Apenas specs congeladas iniciam baseline."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
    </CoreCluster>

    <CorePipelineStrip v-if="vista === 'momento'" :stages="stages" :active="null" />

    <CorePanel icon="Landmark" title="Baselines" :count="baselines.length" code="spec_baseline_get_v1" padding="none">
      <CoreListRow v-for="b in baselines" :key="b.code" flat clickable @click="abrir(b.code)">
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ b.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ b.t }}</CoreText>
            <CoreBadge :tone="estadoTone(b.estado)" size="xs">{{ b.estado }}</CoreBadge>
            <CoreBadge v-if="b.modo" tone="neutral" size="xs">{{ b.modo }}</CoreBadge>
          </CoreCluster>
          <CoreText variant="caption" tone="muted" as="span">{{ b.sub }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge v-if="b.agente" tone="ai" size="xs">agente ativo</CoreBadge>
          <PdLock v-if="b.baselinizado" />
          <PdChevron v-else />
        </template>
      </CoreListRow>
    </CorePanel>

    <CoreCallout tone="info">
      Apenas <strong>specs congeladas</strong> iniciam baseline. A ARQ-001 herda a SPEC-001<template v-if="fio.specCongelada"> (congelada ✓).</template><template v-else> — aguardando o congelamento da SPEC-001.</template>
    </CoreCallout>
  </PdPage>
</template>
