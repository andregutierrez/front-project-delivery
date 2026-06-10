<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CoreViewSwitcher, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton,
  CoreCallout, useToast, type ChecklistItem,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdGateCard from '@/components/PdGateCard.vue'
import PdGrow from '@/components/PdGrow.vue'
import PdTradeoffDialog, { type TradeoffOption } from '@/components/PdTradeoffDialog.vue'
import { useColecaoLocal } from '@/composables/useColecaoLocal'
import { useFioStore } from '@/store/fio'

const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'frentes' | 'checklist'>('frentes')
const vistaOpcoes = [
  { value: 'frentes', label: '5 frentes', icon: 'Palette' },
  { value: 'checklist', label: 'Checklist', icon: 'ListChecks' },
]

const col = useColecaoLocal({
  suggestions: [{ id: 'd1', title: 'Empty state para fila de exportação vazia', meta: 'guia-de-definicao · confiança média' }],
  onAccept: () => toast.info('Frente de design atualizada (ilustrativo).'),
})

const conciliacaoOpen = ref(false)
const conciliacaoOptions: TradeoffOption[] = [
  { value: 'polling', label: 'Polling 5s com skeleton', pros: 'alinha com a arquitetura (ADR-007), sem WebSocket', contras: 'atualização não instantânea' },
  { value: 'tempo-real', label: 'Tempo-real no v2', pros: 'experiência instantânea', contras: 'exige WebSocket — fora do MVP' },
]
function acordar(decisao: string, racional: string) {
  const label = decisao === 'polling' ? 'polling 5s com skeleton' : 'tempo-real no v2'
  fioStore.acordarConciliacao(label, racional)
  toast.success('Conciliação 03‖04 acordada (TL + Designer) — conflito zerado, LED registrado.')
}
function handoff() {
  fioStore.handoffDesign()
  toast.success('Handoff de design empacotado → F05 Implementação.')
}

function frenteTone(e: string) { return e === 'Pronto' ? 'success' : e === 'Em curso' ? 'info' : 'warning' }

const gateItems = computed<ChecklistItem[]>(() => [
  { state: fio.wcagOk ? 'ok' : 'fail', label: 'WCAG AA verificado' },
  { state: fio.conciliacao0304 === 0 ? 'ok' : 'fail', label: fio.conciliacao0304 === 0 ? 'Conciliação 03‖04 acordada' : 'Conciliação 03‖04: 1 conflito' },
])
const wcagItems: ChecklistItem[] = [
  { state: 'ok', label: 'Mockups cobrem todos os estados (progresso, sucesso, falha, reenvio)' },
  { state: 'ok', label: 'Contraste AA em todos os textos (mín. 4.5:1)' },
  { state: 'ok', label: 'Componentes mapeados para core-ui (sem fork de estilo)' },
  { state: 'ok', label: 'UX copy revisada e versionada' },
]
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Designer · F04 Design · padrão AI-first"
      title="Design Spec · Exportação PDF"
      subtitle="Cinco frentes paralelas; handoff condicionado a WCAG AA e à conciliação 03‖04 com a arquitetura."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
    </CoreCluster>

    <CoreCallout v-if="!fio.specCongelada" tone="danger" icon="OctagonAlert">
      <strong>Aguarda spec congelada.</strong> O design parte da SPEC-001 congelada — o gate de handoff fica desabilitado.
    </CoreCallout>

    <CoreGrid :columns="'minmax(0,1fr) 280px'" gap="md">
      <CoreStack gap="md">
        <PdColecaoIA
          v-show="vista === 'frentes'"
          title="Frentes do design" icon="Palette" :count="fio.frentes.length"
          :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
          :sending="col.sending.value" agent-name="guia-de-definicao"
          @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
          @add="col.adicionar" @ask="col.perguntar"
        >
          <CoreListRow v-for="f in fio.frentes" :key="f.code" flat>
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ f.code }}</CoreText></template>
            <CoreStack gap="none">
              <CoreText variant="body" weight="medium" as="span">{{ f.t }}</CoreText>
              <CoreText variant="caption" tone="muted" as="span">{{ f.sub }}</CoreText>
            </CoreStack>
            <template #end>
              <CoreBadge :tone="frenteTone(f.estado)" size="xs">{{ f.estado === 'conflito' ? '1 conflito' : f.estado }}</CoreBadge>
            </template>
          </CoreListRow>
        </PdColecaoIA>

        <CorePanel v-show="vista === 'checklist'" icon="ListChecks" title="Checklist de handoff" padding="md">
          <CoreStack gap="sm">
            <CoreCluster v-for="it in wcagItems" :key="it.label" gap="xs" align="start">
              <CoreText variant="caption" tone="success" as="span">✓</CoreText>
              <CoreText variant="caption" tone="muted">{{ it.label }}</CoreText>
            </CoreCluster>
            <CoreCluster gap="xs" align="start">
              <CoreText variant="caption" :tone="fio.conciliacao0304 === 0 ? 'success' : 'danger'" as="span">{{ fio.conciliacao0304 === 0 ? '✓' : '✗' }}</CoreText>
              <CoreText variant="caption" tone="muted">Conciliação 03‖04: fluxo prevê tempo-real × arquitetura decidiu polling 5s</CoreText>
            </CoreCluster>
          </CoreStack>
        </CorePanel>

        <!-- Conciliação 03‖04 -->
        <CorePanel accent="ai" icon="GitMerge" title="Conciliação 03‖04 · ledger vivo" padding="md">
          <CoreCluster gap="sm" align="center">
            <CoreStack gap="none">
              <CoreText variant="body" weight="medium" as="span">Progresso em tempo-real × arquitetura decidiu polling 5s</CoreText>
              <CoreText variant="caption" tone="muted" as="span">{{ fio.conciliacao0304 === 0 ? 'acordado — conflito zerado' : 'em conflito — precisa de acordo TL + Designer' }}</CoreText>
            </CoreStack>
            <PdGrow />
            <CoreBadge v-if="fio.conciliacao0304 === 0" tone="success" size="sm">acordado</CoreBadge>
            <CoreButton v-else variant="ai" size="sm" @click="conciliacaoOpen = true">Acordar (TL + Designer)</CoreButton>
          </CoreCluster>
        </CorePanel>
      </CoreStack>

      <CoreStack gap="md">
        <PdGateCard
          title="Gate · Handoff" :items="gateItems"
          button-label="Handoff para F05" button-icon="Send"
          :ready="fio.specCongelada && fioStore.handoffPronto"
          @act="handoff"
        />
        <CoreCallout tone="info">Handoff só após WCAG AA + conciliação 03‖04 zerados.</CoreCallout>
      </CoreStack>
    </CoreGrid>

    <PdTradeoffDialog
      v-model:open="conciliacaoOpen" title="Acordar conciliação 03‖04" code="03‖04"
      :options="conciliacaoOptions" decide-label="Registrar acordo (TL + Designer)"
      @decide="acordar"
    />
  </PdPage>
</template>
