<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreGrid, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton,
  CoreCallout, CoreMetaPill, CoreFormDialog, CoreField, CoreInput, useToast, type ChecklistItem,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdGateCard from '@/components/PdGateCard.vue'
import PdLedgerTimeline from '@/components/PdLedgerTimeline.vue'
import PdTradeoffDialog, { type TradeoffOption } from '@/components/PdTradeoffDialog.vue'
import { useColecaoLocal } from '@/composables/useColecaoLocal'
import { useFioStore } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const adrCol = useColecaoLocal({
  suggestions: [{ id: 'adr1', title: 'Cache de PDFs recorrentes (24h)', badge: 'trade-off', sub: 'Agente detectou 38% de exportações repetidas no QNT-004 — cache reduziria a fila.', meta: 'guia-de-decisao · confiança média' }],
  fields: [{ key: 't', label: 'Título do ADR', required: true }, { key: 'ctx', label: 'Contexto', type: 'textarea' }],
  onAccept: (p) => fio.adrs.push({ code: 'ADR-00' + (8 + fio.adrs.length), t: p.title, sub: p.sub ?? '—', estado: 'Em decisão', via: 'ia' }),
  onAdd: (r) => fio.adrs.push({ code: 'ADR-00' + (8 + fio.adrs.length), t: r.t ?? '—', sub: r.ctx ?? '—', estado: 'Em decisão', via: 'humano' }),
})

// ADR-007 trade-off
const adr007Open = ref(false)
const adr007Options: TradeoffOption[] = [
  { value: 'A', label: 'Opção A · SQS (fila gerenciada)', pros: 'resiliência, retry nativo, escala', contras: 'custo recorrente, dependência AWS' },
  { value: 'B', label: 'Opção B · worker interno', pros: 'simplicidade, sem custo extra', contras: 'operação manual, sem retry nativo' },
]
function decidirAdr007(opcao: string, racional: string) {
  fioStore.decidirAdr007(opcao as 'A' | 'B', racional)
  toast.ai('ADR-007 decidido — T-13 desbloqueada no /plano (toast cross-fase) e ff-queue ✓.')
}
function clicarAdr(code: string) {
  if (code === 'ADR-007' && !fioStore.adr007Decidido) adr007Open.value = true
}

// Contrato C1
const contratoOpen = ref(false)
const contrato = reactive({ nome: 'export-api', versao: 'OpenAPI v1' })
function salvarContrato() {
  fioStore.definirContratoC1(contrato.nome, contrato.versao)
  contratoOpen.value = false
  toast.success('Contrato do C1 definido.')
}

function baselinizar() {
  fioStore.baselinizar()
  toast.success('ARQ-001 baselinizada v1.0 — /plano destravado.')
}

const gateItems = computed<ChecklistItem[]>(() => [
  { state: 'ok', label: 'Estruturar concluído (4 comp.)' },
  { state: fioStore.adr007Decidido ? 'ok' : 'fail', label: fioStore.adr007Decidido ? 'ADR-007 decidido' : 'ADR-007 sem decisão' },
  { state: fioStore.contratoC1Ok ? 'ok' : 'fail', label: fioStore.contratoC1Ok ? 'Contrato C1 definido' : 'Contrato C1 pendente' },
  { state: fio.conciliacao0304 === 0 ? 'ok' : 'pending', label: 'Conciliação 03‖04 (em aberto, não bloqueia)' },
])

function adrTone(e: string) { return e === 'Decidido' ? 'success' : 'warning' }
function compTone(e: string) { return e === 'ok' ? 'neutral' : 'warning' }
</script>

<template>
  <PdPage>
    <CoreCluster gap="sm" align="center">
      <CoreButton variant="ghost" size="sm" icon-left="ArrowLeft" @click="router.push('/arquitetura')">Arquitetura</CoreButton>
      <CoreText variant="mono" tone="subtle" as="span">F03 · de SPEC-001</CoreText>
    </CoreCluster>
    <CoreCluster gap="sm" align="center">
      <CoreText variant="h3" as="h1">ARQ-001 · Exportação de Relatórios PDF</CoreText>
      <CoreBadge :tone="fio.baselineOk ? 'success' : 'ai'">{{ fio.baselineOk ? 'Baselinizado v1.0' : 'Em decisão' }}</CoreBadge>
    </CoreCluster>

    <CoreCallout v-if="!fio.specCongelada" tone="danger" icon="OctagonAlert">
      <strong>Aguarda spec congelada.</strong> A baseline só inicia com a SPEC-001 congelada — o gate fica desabilitado.
    </CoreCallout>

    <CoreCluster gap="sm" align="center">
      <CoreMetaPill label="Entrada" :value="fio.specCongelada ? 'SPEC-001 v1.0 congelada' : 'SPEC-001 (aguardando)'" />
      <CoreMetaPill label="Modo" value="Completo" />
      <CoreBadge tone="success" size="xs">A · Estruturar ✓</CoreBadge>
      <CoreBadge tone="ai" size="xs">B · Decidir</CoreBadge>
      <CoreBadge tone="neutral" size="xs">C · Validar</CoreBadge>
    </CoreCluster>
    <CoreCallout tone="ai" icon="Bot">
      <strong>guia-de-decisao-arquitetural</strong> ativo · orquestra as 4 frentes do Decidir · propõe, estrutura e registra — <strong>o TL decide</strong>.
    </CoreCallout>

    <CoreGrid :columns="'minmax(0,1fr) 280px'" gap="md">
      <CoreStack gap="md">
        <!-- Frente 1 · ADRs (AI-first) -->
        <PdColecaoIA
          title="Frente 1 · ADRs & trade-offs" icon="BookOpen" :count="fio.adrs.length"
          :suggestions="adrCol.suggestions.value" :fields="adrCol.fields" :messages="adrCol.messages.value"
          :sending="adrCol.sending.value" agent-name="guia-de-decisao-arquitetural"
          @accept="adrCol.aceitar" @dismiss="adrCol.descartar" @accept-all="adrCol.aceitarTodas"
          @add="adrCol.adicionar" @ask="adrCol.perguntar"
        >
          <CoreListRow
            v-for="a in fio.adrs" :key="a.code" flat
            :clickable="a.code === 'ADR-007' && !fioStore.adr007Decidido"
            @click="clicarAdr(a.code)"
          >
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ a.code }}</CoreText></template>
            <CoreStack gap="none">
              <CoreText variant="body" weight="medium" as="span">{{ a.t }}</CoreText>
              <CoreText variant="caption" tone="muted" as="span">{{ a.sub }}</CoreText>
            </CoreStack>
            <template #end>
              <CoreBadge :tone="a.via === 'humano' ? 'neutral' : 'ai'" size="xs">{{ a.via === 'humano' ? 'TL' : 'IA' }}</CoreBadge>
              <CoreBadge :tone="adrTone(a.estado)" size="xs">{{ a.estado }}</CoreBadge>
            </template>
          </CoreListRow>
        </PdColecaoIA>

        <!-- Frente 2 · Componentes -->
        <CorePanel icon="Boxes" title="Frente 2 · Componentes" :count="fio.componentes.length" code="conventions_read_v1" padding="none">
          <CoreListRow v-for="c in fio.componentes" :key="c.code" flat>
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ c.code }}</CoreText></template>
            <CoreStack gap="none">
              <CoreCluster gap="xs" align="center">
                <CoreText variant="body" weight="medium" as="span">{{ c.nome }}</CoreText>
                <CoreBadge tone="info" size="xs">{{ c.tipo }}</CoreBadge>
              </CoreCluster>
              <CoreText variant="caption" tone="muted" as="span">{{ c.sub }}</CoreText>
            </CoreStack>
            <template #end>
              <CoreButton v-if="c.code === 'C1' && c.estado === 'pendente'" variant="primary" size="sm" @click="contratoOpen = true">Definir contrato</CoreButton>
              <CoreBadge v-else :tone="compTone(c.estado)" size="xs">{{ c.estado === 'ok' ? 'ok' : 'contrato pendente' }}</CoreBadge>
            </template>
          </CoreListRow>
        </CorePanel>

        <PdLedgerTimeline title="Ledger · ADRs decididos" code="ledger_de_adrs" :entries="fio.adrLedger" icon="ScrollText" />
      </CoreStack>

      <CoreStack gap="md">
        <PdGateCard
          title="Gate · Baseline" :items="gateItems"
          button-label="Baselinizar ARQ v1.0" button-icon="Landmark"
          :ready="fioStore.baselinePronto" code="baseline · ledger imutável"
          @act="baselinizar"
        />
        <CorePanel icon="Gauge" title="NFRs mapeados" padding="md">
          <CoreStack gap="xs">
            <CoreText variant="caption" tone="muted"><strong>NFR-01</strong> P95 ≤ 2s → fitness ff-export-p95</CoreText>
            <CoreText variant="caption" tone="muted"><strong>NFR-02</strong> LGPD 90d → política files-store</CoreText>
          </CoreStack>
        </CorePanel>
      </CoreStack>
    </CoreGrid>

    <PdTradeoffDialog
      v-model:open="adr007Open" title="ADR-007 · Fila assíncrona" code="ADR-007"
      :options="adr007Options" decide-label="Decidir (TL — assume o trade-off)"
      guarda="skill-guarda: opção fora da stack obrigatória vira ADR de desvio ou ajuste (escolha consciente)."
      @decide="decidirAdr007"
    />

    <CoreFormDialog v-model="contratoOpen" title="Definir contrato do C1 · export-api" save-label="Definir" @submit="salvarContrato">
      <CoreStack gap="sm">
        <CoreField label="Nome do contrato"><CoreInput v-model="contrato.nome" /></CoreField>
        <CoreField label="Versão"><CoreInput v-model="contrato.versao" /></CoreField>
      </CoreStack>
    </CoreFormDialog>
  </PdPage>
</template>
