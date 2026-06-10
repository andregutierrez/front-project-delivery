<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreGrid, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton,
  CoreProgress, CoreDrawer, CoreInput, CoreTextarea, CoreIcon, useToast, type ChecklistItem,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdGateCard from '@/components/PdGateCard.vue'
import PdLedgerTimeline from '@/components/PdLedgerTimeline.vue'
import { useColecaoLocal } from '@/composables/useColecaoLocal'
import { useFioStore } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const usCol = useColecaoLocal({
  suggestions: [{ id: 'us1', title: 'Reenviar exportação que falhou em 1 clique', badge: 'Should', sub: 'Derivada do padrão QNT-004 (73% de falhas >5MB) + INT-016.', meta: 'agente de requisitos · confiança média' }],
  fields: [{ key: 't', label: 'Título', required: true }, { key: 'prio', label: 'Prioridade' }, { key: 'ca', label: 'Critérios de aceite', type: 'textarea' }],
  onAccept: (p) => fio.us.push({ code: 'US-0' + (fio.us.length + 1), t: p.title, ca: p.sub, estado: 'Nova', prio: 'Should', via: 'ia' }),
  onAdd: (r) => fio.us.push({ code: 'US-0' + (fio.us.length + 1), t: r.t ?? '—', ca: r.ca, estado: 'Nova', prio: (r.prio as 'Must' | 'Should' | 'Could') || 'Could', via: 'humano' }),
})

// Q-07 resolução
const q07Open = ref(false)
const q07Decisao = ref('')
const q07Racional = ref('')
const q07Pronto = computed(() => q07Decisao.value.trim().length > 2 && q07Racional.value.trim().length >= 10)
function resolverQ07() {
  if (!q07Pronto.value) return
  fioStore.resolverQ07(q07Decisao.value.trim(), q07Racional.value.trim())
  q07Open.value = false
  q07Decisao.value = ''; q07Racional.value = ''
  toast.success('Q-07 resolvida — entrada imutável no ledger (LED).')
}

function assinar(papel: 'PM' | 'TL' | 'Designer', nome: string) {
  fioStore.assinar(papel)
  toast.info(`${nome} assinou.`)
}
function congelar() {
  fioStore.congelarSpec()
  toast.success('SPEC-001 congelada v1.0 — F03 e F04 destravadas; mudanças passam a exigir nova versão.')
}

const gateItems = computed<ChecklistItem[]>(() => [
  { state: fioStore.q07Resolvida ? 'ok' : 'fail', label: fioStore.q07Resolvida ? 'Q-07 resolvida' : 'Q-07 bloqueante aberta' },
  { state: 'ok', label: 'USs sem conflito 03‖04' },
  { state: fioStore.signoffsCount === 3 ? 'ok' : 'pending', label: `Sign-offs ${fioStore.signoffsCount}/3` },
])

function usEstadoTone(e: string) { return e === 'Aceita' ? 'success' : e === 'Em revisão' ? 'warning' : 'info' }
function qrTone(e: string) { return e === 'Aberta' ? 'danger' : e === 'Em decisão' ? 'warning' : 'success' }
</script>

<template>
  <PdPage>
    <CoreCluster gap="sm" align="center">
      <CoreButton variant="ghost" size="sm" icon-left="ArrowLeft" @click="router.push('/specs')">Specs</CoreButton>
      <CoreText variant="mono" tone="subtle" as="span">F02 · Requisitos · de DOS-007</CoreText>
    </CoreCluster>
    <CoreCluster gap="sm" align="center">
      <CoreText variant="h3" as="h1">SPEC-001 · Exportação de Relatórios PDF</CoreText>
      <CoreBadge :tone="fio.specCongelada ? 'success' : 'warning'">{{ fio.specCongelada ? 'Congelada ' + fio.specVersao : 'Em especificação ' + fio.specVersao }}</CoreBadge>
    </CoreCluster>

    <CoreGrid :columns="'minmax(0,1fr) 280px'" gap="md">
      <!-- conteúdo -->
      <CoreStack gap="md">
        <!-- USs (AI-first) -->
        <PdColecaoIA
          title="Histórias de usuário" icon="FileText" :count="fio.us.length"
          :suggestions="usCol.suggestions.value" :fields="usCol.fields" :messages="usCol.messages.value"
          :sending="usCol.sending.value" agent-name="Agente de requisitos"
          @accept="usCol.aceitar" @dismiss="usCol.descartar" @accept-all="usCol.aceitarTodas"
          @add="usCol.adicionar" @ask="usCol.perguntar"
        >
          <CoreListRow v-for="u in fio.us" :key="u.code" flat>
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ u.code }}</CoreText></template>
            <CoreStack gap="none">
              <CoreCluster gap="xs" align="center">
                <CoreText variant="body" weight="medium" as="span">{{ u.t }}</CoreText>
                <CoreBadge :tone="usEstadoTone(u.estado)" size="xs">{{ u.estado }}</CoreBadge>
                <CoreBadge tone="neutral" size="xs">{{ u.prio }}</CoreBadge>
                <CoreBadge :tone="u.via === 'humano' ? 'neutral' : 'ai'" size="xs">{{ u.via === 'humano' ? 'humano' : 'IA ✓' }}</CoreBadge>
              </CoreCluster>
              <CoreText v-if="u.ca" variant="caption" tone="muted" as="span">CA: {{ u.ca }}</CoreText>
            </CoreStack>
          </CoreListRow>
        </PdColecaoIA>

        <!-- NFRs -->
        <CorePanel icon="Gauge" title="Requisitos não funcionais" :count="fio.nfr.length" padding="none">
          <CoreListRow v-for="n in fio.nfr" :key="n.code" flat>
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ n.code }}</CoreText></template>
            <CoreCluster gap="xs" align="center">
              <CoreText variant="body" weight="medium" as="span">{{ n.t }}</CoreText>
              <CoreBadge :tone="n.cat === 'Desempenho' ? 'danger' : 'warning'" size="xs">{{ n.cat }}</CoreBadge>
              <CoreBadge v-if="n.mand" tone="neutral" size="xs">Mandatório</CoreBadge>
            </CoreCluster>
          </CoreListRow>
        </CorePanel>

        <!-- Questões & Riscos -->
        <CorePanel icon="CircleHelp" title="Questões & Riscos" :count="fio.qr.length" padding="none">
          <CoreListRow v-for="q in fio.qr" :key="q.code" flat :accent="q.code === 'Q-07' && !fioStore.q07Resolvida ? 'danger' : 'none'">
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ q.code }}</CoreText></template>
            <CoreStack gap="none">
              <CoreText variant="body" weight="medium" as="span">{{ q.t }}</CoreText>
              <CoreText variant="caption" tone="muted" as="span">{{ q.sub }}</CoreText>
            </CoreStack>
            <template #end>
              <CoreButton v-if="q.code === 'Q-07' && !fioStore.q07Resolvida" variant="primary" size="sm" @click="q07Open = true">Resolver</CoreButton>
              <CoreBadge :tone="qrTone(q.estado)" size="xs">{{ q.estado }}</CoreBadge>
            </template>
          </CoreListRow>
        </CorePanel>

        <PdLedgerTimeline title="Ledger · decisões imutáveis" code="ledger_entry_get_v1" :entries="fio.ledger" />
      </CoreStack>

      <!-- rail -->
      <CoreStack gap="md">
        <CorePanel icon="Users" title="Sign-offs" padding="none">
          <CoreListRow v-for="s in fio.signoffs" :key="s.papel" flat>
            <template #start><CoreIcon :name="s.assinou ? 'Check' : 'Clock'" :size="15" :class="s.assinou ? 'text-success-700' : 'text-ink-4'" /></template>
            <CoreStack gap="none">
              <CoreText variant="body" weight="medium" as="span">{{ s.nome }} · {{ s.papel }}</CoreText>
              <CoreText variant="mono" tone="subtle" as="span">{{ s.assinou ? 'assinou · ' + s.data : 'aguardando' }}</CoreText>
            </CoreStack>
            <template #end>
              <CoreButton v-if="!s.assinou" variant="secondary" size="sm" @click="assinar(s.papel, s.nome)">Assinar</CoreButton>
              <CoreBadge v-else tone="success" size="xs">✓</CoreBadge>
            </template>
          </CoreListRow>
        </CorePanel>

        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">aferir-ambiguidade-da-spec · reporta, não decide</CoreText>
          <CoreProgress :value="88" tone="success" />
          <CoreText variant="mono" tone="subtle" as="span">88% · critérios verificáveis · sem termo vago</CoreText>
        </CoreStack>

        <PdGateCard
          title="Gate · Congelamento" :items="gateItems"
          button-label="Congelar spec v1.0" button-icon="Snowflake"
          :ready="fioStore.congelarPronto" code="spec_baseline_freeze_v1 · ledger imutável"
          @act="congelar"
        />
      </CoreStack>
    </CoreGrid>

    <!-- Q-07 resolver -->
    <CoreDrawer v-model="q07Open" mode="overlay" side="right" size="md" title="Resolver Q-07 · Timeout máximo da fila">
      <CoreStack gap="md">
        <CoreText variant="caption" tone="muted">Decisão e racional obrigatórios. A resolução vira entrada imutável no ledger e libera o gate.</CoreText>
        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">Decisão</CoreText>
          <CoreInput v-model="q07Decisao" placeholder="ex.: timeout de 15 min com retry exponencial" />
        </CoreStack>
        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">Racional (obrigatório)</CoreText>
          <CoreTextarea v-model="q07Racional" :rows="3" placeholder="Por quê…" />
        </CoreStack>
        <CoreCluster gap="sm" align="center">
          <CoreButton variant="primary" :disabled="!q07Pronto" @click="resolverQ07">Resolver e registrar no ledger</CoreButton>
          <CoreButton variant="ghost" @click="q07Open = false">Cancelar</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CoreDrawer>
  </PdPage>
</template>
