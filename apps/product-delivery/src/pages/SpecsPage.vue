<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreViewSwitcher, CorePipelineStrip, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge,
  CoreIcon, useToast, type PipelineStage,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdChevron from '@/components/PdChevron.vue'
import PdLock from '@/components/PdLock.vue'
import { useColecaoLocal } from '@/composables/useColecaoLocal'
import { useFioStore } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'lista' | 'funil'>('lista')
const filtro = ref('')
const vistaOpcoes = [
  { value: 'lista', label: 'Lista', icon: 'List' },
  { value: 'funil', label: 'Funil', icon: 'Filter' },
]

const specs = computed(() => [
  {
    code: 'SPEC-001', t: 'Exportação de Relatórios PDF',
    estado: fio.specCongelada ? 'Congelada' : 'Em especificação', versao: fio.specVersao,
    sub: fio.specCongelada ? '3 US · 2 NFR · congelada · sinais SIG-042, SIG-041' : '3 US · 2 NFR · Q-07 bloqueante · sinais SIG-042, SIG-041',
    dos: 'DOS-007', bloqueante: !fio.specCongelada && !fioStore.q07Resolvida, congelada: fio.specCongelada,
  },
  { code: 'SPEC-002', t: 'Filtros avançados do painel', estado: 'Rascunho', versao: '', sub: '1 US · sinal SIG-039', bloqueante: false, congelada: false },
  { code: 'SPEC-003', t: 'Auditoria & rastreabilidade', estado: 'Congelada', versao: 'v1.0', sub: '5 US · 3 NFR · sinal SIG-035 · baseline ARQ em F03', bloqueante: false, congelada: true },
])

const lista = computed(() => filtro.value ? specs.value.filter(s => s.estado.startsWith(filtro.value)) : specs.value)

const stages = computed<PipelineStage[]>(() => [
  { key: 'Rascunho', label: '01 · Rascunho', count: 1 },
  { key: 'Em especificação', label: '02 · Em especificação', count: fio.specCongelada ? 0 : 1 },
  { key: 'Congelada', label: '03 · Congelada', count: fio.specCongelada ? 2 : 1 },
  { key: 'Descontinuada', label: 'Descontinuada', count: 0, archived: true },
])

function estadoTone(e: string) {
  return e === 'Congelada' ? 'success' : e === 'Em especificação' ? 'warning' : 'neutral'
}
function abrir(code: string) {
  if (code === 'SPEC-001') router.push('/specs/SPEC-001')
  else toast.info(`Protótipo acompanha a SPEC-001 — ${code} é ilustrativa.`)
}

const col = useColecaoLocal({
  suggestions: [{ id: 's1', title: 'Nova spec derivada do dossiê DOS-007', meta: 'agente de requisitos · confiança média' }],
  onAccept: () => toast.info('Spec criada a partir do dossiê (ilustrativo).'),
})
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="PM / PO · F02 Requisitos · padrão AI-first"
      title="Specs & Ledger"
      subtitle="Cada spec agrupa USs, NFRs, questões e riscos originados da Descoberta. Questões bloqueantes impedem o gate; o ledger é imutável."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
    </CoreCluster>

    <CorePipelineStrip v-if="vista === 'funil'" :stages="stages" :active="filtro || null" @select="(k) => filtro = filtro === k ? '' : k" />

    <PdColecaoIA
      title="Specs" icon="FileText" :count="lista.length" code="spec_baseline_get_v1"
      :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
      :sending="col.sending.value" agent-name="Agente de requisitos"
      @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
      @add="col.adicionar" @ask="col.perguntar"
    >
      <CoreListRow v-for="s in lista" :key="s.code" flat clickable @click="abrir(s.code)">
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ s.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ s.t }}</CoreText>
            <CoreBadge :tone="estadoTone(s.estado)" size="xs">{{ s.estado }}</CoreBadge>
            <CoreBadge v-if="s.versao" tone="neutral" size="xs">{{ s.versao }}</CoreBadge>
            <CoreBadge v-if="s.bloqueante" tone="danger" size="xs">Q-07 bloqueante</CoreBadge>
          </CoreCluster>
          <CoreText variant="caption" tone="muted" as="span">{{ s.sub }}</CoreText>
        </CoreStack>
        <template #end>
          <PdLock v-if="s.congelada" />
          <PdChevron v-else />
        </template>
      </CoreListRow>
    </PdColecaoIA>
  </PdPage>
</template>
