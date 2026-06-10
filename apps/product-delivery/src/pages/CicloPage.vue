<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CoreViewSwitcher, CorePipelineStrip, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText,
  CoreBadge, CoreButton, CoreCallout, CoreInput, useToast, type PipelineStage,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdLedgerTimeline from '@/components/PdLedgerTimeline.vue'
import { useFioStore } from '@/store/fio'

const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'pipeline' | 'fitness'>('pipeline')
const vistaOpcoes = [
  { value: 'pipeline', label: 'Pipeline', icon: 'GitBranch' },
  { value: 'fitness', label: 'Fitness functions', icon: 'Activity' },
]

const pendentes = computed(() => fio.fitness.filter(f => f.estado !== 'ok').length)
const stages = computed<PipelineStage[]>(() => [
  { key: 'F07', label: 'F07 · Testes', count: 10 - pendentes.value, subLabel: pendentes.value ? `${pendentes.value} fitness pendentes` : 'fitness ok' },
  { key: 'F08', label: 'F08 · Deploy', count: 0, subLabel: 'aguarda F07', disabled: true },
  { key: 'F09', label: 'F09 · Operação', count: 0, disabled: true },
  { key: 'F10', label: 'F10 · Retro', count: 0, subLabel: '→ ledger', disabled: true },
])

const retro = ref('')
function registrarRetro() {
  if (retro.value.trim().length < 5) return
  fioStore.registrarRetro(retro.value.trim())
  retro.value = ''
  toast.success('Aprendizado registrado no ledger (imutável).')
}
function rodar(code: string) {
  fioStore.rodarFitness(code)
  toast.info(`${code} executada.`)
}
function fitTone(e: string) { return e === 'ok' ? 'success' : 'warning' }
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Governança · F07–F10 · ciclo pós-implementação"
      title="Ciclo pós-implementação"
      subtitle="Testes, deploy, operação e retrospectiva; fitness functions derivadas dos ADRs. Deploy e retro são registrados no ledger."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
    </CoreCluster>

    <CoreCallout v-if="!fio.entregaRevisada" tone="info" icon="Info">
      F07–F10 dependem de F05/F06 concluídos. A entrega revisada (veredito da F06) destrava o ciclo.
    </CoreCallout>

    <template v-if="vista === 'pipeline'">
      <CorePipelineStrip :stages="stages" :active="'F07'" />
      <CorePanel icon="ScrollText" title="Retrospectiva (F10) · ledger imutável" padding="md">
        <CoreStack gap="sm">
          <CoreCluster gap="sm" align="center">
            <CoreInput v-model="retro" placeholder="Registrar aprendizado…" />
            <CoreButton variant="primary" size="sm" :disabled="retro.trim().length < 5" @click="registrarRetro">Registrar</CoreButton>
          </CoreCluster>
        </CoreStack>
      </CorePanel>
      <PdLedgerTimeline v-if="fio.retro.length" title="Aprendizados registrados" :entries="fio.retro" />
    </template>

    <CorePanel v-else icon="Activity" title="Fitness functions (derivadas dos ADRs)" :count="fio.fitness.length" padding="none">
      <CoreListRow v-for="f in fio.fitness" :key="f.code" flat>
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ f.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreText variant="body" weight="medium" as="span">{{ f.t }}</CoreText>
          <CoreText variant="caption" tone="muted" as="span">{{ f.sub }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge :tone="fitTone(f.estado)" size="xs">{{ f.estado === 'ok' ? (f.valor ?? 'ok') + ' ✓' : f.estado }}</CoreBadge>
          <CoreButton v-if="f.estado === 'agendada'" variant="secondary" size="sm" @click="rodar(f.code)">Rodar</CoreButton>
          <CoreText v-else-if="f.estado === 'pendente'" variant="mono" tone="subtle" as="span">aguarda ADR-007</CoreText>
        </template>
      </CoreListRow>
    </CorePanel>
  </PdPage>
</template>
