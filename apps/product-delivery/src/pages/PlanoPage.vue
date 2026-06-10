<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreViewSwitcher, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton,
  CoreCallout, CoreMetaPill, CoreCard, CoreGrid, useToast, type ChecklistItem,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdGateCard from '@/components/PdGateCard.vue'
import PdValidacaoDrawer from '@/components/PdValidacaoDrawer.vue'
import PdGrow from '@/components/PdGrow.vue'
import { useColecaoLocal } from '@/composables/useColecaoLocal'
import { useFioStore } from '@/store/fio'
import type { Task } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'componente' | 'board'>('componente')
const vistaOpcoes = [
  { value: 'componente', label: 'Por componente', icon: 'Box' },
  { value: 'board', label: 'Board', icon: 'Columns3' },
]

const c1Tasks = computed(() => fio.tasks.filter(t => t.comp.startsWith('C1')))
const c2Tasks = computed(() => fio.tasks.filter(t => t.comp.startsWith('C2')))
const concluidas = computed(() => fio.tasks.filter(t => t.estado === 'concluida').length)
const bloqueada = computed(() => fio.tasks.some(t => t.estado === 'bloqueada'))

const col = useColecaoLocal({
  suggestions: [{ id: 't1', title: 'Teste de contrato OpenAPI no CI', badge: 'C1', sub: 'Garante que /exports não quebra o contrato congelado.', meta: 'agente de implementação · confiança alta' }],
  onAccept: (p) => fio.tasks.push({ code: 'T-2' + fio.tasks.length, comp: 'C1 · export-api', t: p.title, pronto: 'teste de contrato no CI', estado: 'fila', construtor: 'Marina', validador: 'Pedro' }),
})

// ciclo
const valOpen = ref(false)
const valTask = ref<Task | null>(null)
function iniciar(t: Task) { fioStore.iniciarTask(t.code); toast.info(`${t.code} iniciada por ${t.construtor}.`) }
function enviar(t: Task) { fioStore.enviarValidacao(t.code); toast.info(`${t.code} enviada para validação (${t.validador}).`) }
function abrirValidacao(t: Task) { valTask.value = t; valOpen.value = true }
function aceitar(code: string) {
  fioStore.aceitarTask(code)
  toast.success(`${code} aceita (humano) — conta como feita.`)
}
function abrirPR() {
  fioStore.abrirPR()
  toast.success('PR do delta aberto · PR #187 — /review destravado.')
}

const gateItems = computed<ChecklistItem[]>(() => [
  { state: fio.baselineOk ? 'ok' : 'fail', label: fio.baselineOk ? 'Baseline ARQ v1.0 herdada' : 'Baseline ARQ pendente (F03)' },
  { state: fioStore.todasAceitas ? 'ok' : (bloqueada.value ? 'fail' : 'pending'), label: fioStore.todasAceitas ? 'Todas as tasks aceitas' : (bloqueada.value ? 'T-13 bloqueada (ADR-007)' : `Tasks aceitas ${concluidas.value}/${fio.tasks.length}`) },
  { state: fio.debito.length === 0 ? 'ok' : 'fail', label: 'Débito técnico bloqueante: 0' },
])

const boardCols = computed(() => [
  { key: 'fila', label: 'Fila', tasks: fio.tasks.filter(t => t.estado === 'fila') },
  { key: 'curso', label: 'Em curso', tasks: fio.tasks.filter(t => t.estado === 'curso' || t.estado === 'validacao') },
  { key: 'bloqueada', label: 'Bloqueada', tasks: fio.tasks.filter(t => t.estado === 'bloqueada') },
  { key: 'concluida', label: 'Concluída', tasks: fio.tasks.filter(t => t.estado === 'concluida') },
])
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Dev · F05 Implementação · padrão AI-first"
      title="Plano de implementação · INIT-001"
      subtitle="Tasks com critério de pronto rastreável; construtor e validador separados — o humano aceita entre eles."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
      <PdGrow />
      <CoreMetaPill label="Modo" value="Enxuto" />
      <CoreMetaPill label="Baseline" :value="fio.baselineOk ? 'ARQ v1.0' : 'aguardando F03'" />
      <CoreMetaPill label="Progresso" :value="`${concluidas}/${fio.tasks.length} tasks`" />
      <CoreBadge v-if="bloqueada" tone="danger" size="sm">1 bloqueada (ADR-007)</CoreBadge>
    </CoreCluster>

    <CoreCallout v-if="!fio.baselineOk" tone="warning" icon="TriangleAlert">
      <strong>Aguarda baseline da Arquitetura.</strong> Abrir PR fica desabilitado até a ARQ-001 ser baselinizada (F03).
    </CoreCallout>

    <CoreGrid :columns="'minmax(0,1fr) 280px'" gap="md">
      <CoreStack gap="md">
        <!-- Por componente -->
        <template v-if="vista === 'componente'">
          <PdColecaoIA
            title="C1 · export-api" icon="Box" :count="c1Tasks.length"
            :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
            :sending="col.sending.value" agent-name="Agente de implementação"
            @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
            @add="col.adicionar" @ask="col.perguntar"
          >
            <CoreListRow v-for="t in c1Tasks" :key="t.code" flat>
              <template #start><CoreText variant="mono" tone="subtle" as="span">{{ t.code }}</CoreText></template>
              <CoreStack gap="none">
                <CoreText variant="body" weight="medium" as="span">{{ t.t }}</CoreText>
                <CoreText variant="caption" tone="muted" as="span">pronto: {{ t.pronto }}</CoreText>
              </CoreStack>
              <template #end>
                <CoreButton v-if="t.estado === 'fila'" variant="primary" size="sm" @click="iniciar(t)">Iniciar ({{ t.construtor }})</CoreButton>
                <CoreButton v-else-if="t.estado === 'curso'" variant="secondary" size="sm" @click="enviar(t)">Enviar p/ validação</CoreButton>
                <CoreButton v-else-if="t.estado === 'validacao'" variant="ai" size="sm" @click="abrirValidacao(t)">Laudo & aceitar</CoreButton>
                <CoreBadge v-else tone="success" size="xs">Concluída</CoreBadge>
              </template>
            </CoreListRow>
          </PdColecaoIA>

          <CorePanel icon="Box" title="C2 · export-worker" :count="c2Tasks.length" padding="none">
            <CoreListRow v-for="t in c2Tasks" :key="t.code" flat :accent="t.estado === 'bloqueada' ? 'danger' : 'none'">
              <template #start><CoreText variant="mono" tone="subtle" as="span">{{ t.code }}</CoreText></template>
              <CoreStack gap="none">
                <CoreText variant="body" weight="medium" as="span">{{ t.t }}</CoreText>
                <CoreText variant="caption" tone="muted" as="span">pronto: {{ t.pronto }}</CoreText>
              </CoreStack>
              <template #end>
                <CoreBadge v-if="t.estado === 'bloqueada'" tone="danger" size="xs">Bloqueada · {{ t.bloqueioAdr }}</CoreBadge>
                <CoreButton v-else-if="t.estado === 'fila'" variant="primary" size="sm" @click="iniciar(t)">Iniciar ({{ t.construtor }})</CoreButton>
                <CoreButton v-else-if="t.estado === 'curso'" variant="secondary" size="sm" @click="enviar(t)">Enviar p/ validação</CoreButton>
                <CoreButton v-else-if="t.estado === 'validacao'" variant="ai" size="sm" @click="abrirValidacao(t)">Laudo & aceitar</CoreButton>
                <CoreBadge v-else tone="success" size="xs">Concluída</CoreBadge>
              </template>
            </CoreListRow>
          </CorePanel>
        </template>

        <!-- Board -->
        <CoreGrid v-else :columns="4" gap="sm">
          <CoreStack v-for="bc in boardCols" :key="bc.key" gap="xs">
            <CoreText variant="overline" tone="subtle">{{ bc.label }} · {{ bc.tasks.length }}</CoreText>
            <CoreCard v-for="t in bc.tasks" :key="t.code" variant="subtle" padding="sm">
              <CoreStack gap="none">
                <CoreText variant="mono" tone="subtle" as="span">{{ t.code }}</CoreText>
                <CoreText variant="caption" tone="muted" as="span">{{ t.t }}</CoreText>
              </CoreStack>
            </CoreCard>
          </CoreStack>
        </CoreGrid>
      </CoreStack>

      <CoreStack gap="md">
        <CorePanel icon="Users" title="Papéis" padding="md">
          <CoreStack gap="xs">
            <CoreText variant="caption" tone="muted"><strong>Construtora</strong> · Marina</CoreText>
            <CoreText variant="caption" tone="muted"><strong>Validador</strong> · Pedro</CoreText>
            <CoreCallout tone="warning">Construtor ≠ validador — inegociável.</CoreCallout>
          </CoreStack>
        </CorePanel>
        <PdGateCard
          title="Saída da fase" :items="gateItems"
          button-label="Abrir PR do delta" button-icon="GitPullRequest"
          :ready="fioStore.prPronto" :code="fio.prAberto ? 'PR ' + fio.prNumero + ' aberto' : undefined"
          @act="abrirPR"
        />
      </CoreStack>
    </CoreGrid>

    <PdValidacaoDrawer v-model:open="valOpen" :task="valTask" @aceitar="aceitar" />
  </PdPage>
</template>
