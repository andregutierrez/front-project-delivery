<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreViewSwitcher, CorePipelineStrip, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText,
  CoreBadge, CoreButton, CoreKpiTile, CoreGrid, CoreCallout, useToast, type PipelineStage,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdChevron from '@/components/PdChevron.vue'
import PdPanelFooter from '@/components/PdPanelFooter.vue'
import { useFioStore } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'tabela' | 'fases'>('tabela')
const vistaOpcoes = [
  { value: 'tabela', label: 'Tabela', icon: 'LayoutGrid' },
  { value: 'fases', label: 'Fases', icon: 'GitBranch' },
]

const initFase = computed(() => {
  if (fio.entregaRevisada) return 'F07 · Pós-impl'
  if (fio.prAberto) return 'F06 · Code Review'
  if (fio.baselineOk) return 'F05 · Implementação'
  if (fio.specCongelada) return 'F03 · Arquitetura'
  return 'F02 · Requisitos'
})
const bloqueantesAbertos = computed(() => fioStore.bloqueantes.filter(b => b.tipo === 'bloqueante').length)

const iniciativas = computed(() => [
  { code: 'INIT-001', t: 'Exportação de Relatórios PDF', fase: initFase.value, faseTone: 'ai' as const, gate: fio.prAberto ? 'Veredito' : fio.baselineOk ? 'PR do delta' : 'Baseline', bloqueante: fioStore.adr007Decidido ? '—' : 'ADR-007', rota: '/plano' },
  { code: 'DOS-007', t: 'Exportação (Descoberta)', fase: 'F01 · Imersão', faseTone: 'warning' as const, gate: 'Gate B', bloqueante: '2 entrevistas', rota: '/temas/DOS-007' },
  { code: 'SPEC-002', t: 'Filtros avançados', fase: 'F02 · Requisitos', faseTone: 'neutral' as const, gate: 'Congelamento', bloqueante: '—', rota: '/specs' },
])

const fases: PipelineStage[] = [
  { key: 'F01', label: 'F01 Descoberta', count: 1, subLabel: 'DOS-007' },
  { key: 'F02', label: 'F02 Requisitos', count: 1, subLabel: 'SPEC-002' },
  { key: 'F03', label: 'F03 Arquitetura', count: 0 },
  { key: 'F04', label: 'F04 Design', count: 0 },
  { key: 'F05', label: 'F05 Implementação', count: 1, subLabel: 'INIT-001' },
  { key: 'F06', label: 'F06–F10', count: 0 },
]

function cobrar(code: string) { toast.info(`Cobrança enviada ao dono de ${code}.`) }
function ver(rota: string) { router.push(rota) }
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Governança · transversal"
      title="Portfolio"
      subtitle="Visão multi-iniciativa com bloqueantes e gates derivados dos stores reais — somem quando resolvidos."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
    </CoreCluster>

    <CoreGrid :columns="4" gap="sm">
      <CoreKpiTile label="Iniciativas ativas" :value="3" />
      <CoreKpiTile label="Bloqueantes abertos" :value="bloqueantesAbertos" :tone="bloqueantesAbertos ? 'danger' : 'success'" />
      <CoreKpiTile label="Gates pendentes" :value="3" tone="warning" />
      <CoreKpiTile label="Agentes ativos" :value="5" tone="ai" />
    </CoreGrid>

    <template v-if="vista === 'tabela'">
      <CorePanel icon="LayoutGrid" title="Iniciativas" :count="iniciativas.length" code="portfolio_get_v1" padding="none">
        <CoreListRow v-for="i in iniciativas" :key="i.code" flat clickable @click="ver(i.rota)">
          <template #start><CoreText variant="mono" tone="subtle" as="span">{{ i.code }}</CoreText></template>
          <CoreStack gap="none">
            <CoreCluster gap="xs" align="center">
              <CoreText variant="body" weight="medium" as="span">{{ i.t }}</CoreText>
              <CoreBadge :tone="i.faseTone" size="xs">{{ i.fase }}</CoreBadge>
            </CoreCluster>
            <CoreCluster gap="xs" align="center">
              <CoreText variant="mono" tone="subtle" as="span">gate: {{ i.gate }}</CoreText>
              <CoreBadge v-if="i.bloqueante !== '—'" tone="danger" size="xs">{{ i.bloqueante }}</CoreBadge>
            </CoreCluster>
          </CoreStack>
          <template #end><PdChevron /></template>
        </CoreListRow>
      </CorePanel>

      <CorePanel icon="OctagonAlert" title="Bloqueantes & gates · vivos" :count="fioStore.bloqueantes.length" padding="none">
        <CoreListRow v-for="b in fioStore.bloqueantes" :key="b.code" flat>
          <template #start><CoreBadge :tone="b.tipo === 'bloqueante' ? 'danger' : 'warning'" size="xs">{{ b.tipo }}</CoreBadge></template>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ b.t }}</CoreText>
            <CoreText variant="caption" tone="muted" as="span">dono: {{ b.dono }} · {{ b.idade }}</CoreText>
          </CoreStack>
          <template #end>
            <CoreButton variant="secondary" size="sm" @click="cobrar(b.code)">Cobrar</CoreButton>
            <CoreButton variant="ghost" size="sm" @click="ver(b.rota)">Ver</CoreButton>
          </template>
        </CoreListRow>
        <PdPanelFooter v-if="!fioStore.bloqueantes.length">
          <CoreText variant="caption" tone="success">✓ Nenhum bloqueante aberto — o fio está limpo.</CoreText>
        </PdPanelFooter>
      </CorePanel>

      <CoreCallout v-if="fio.conciliacao0304 > 0" tone="warning" icon="TriangleAlert">
        <strong>Loop de retorno detectado:</strong> conflito 03‖04 na INIT-001 (tempo-real × polling) — devolvido ao TL e Designer.
      </CoreCallout>
    </template>

    <template v-else>
      <CorePipelineStrip :stages="fases" :active="'F05'" />
    </template>
  </PdPage>
</template>
