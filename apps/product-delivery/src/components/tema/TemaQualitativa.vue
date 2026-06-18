<script setup lang="ts">
import { ref } from 'vue'
import {
  CoreStack, CorePanel, CoreListRow, CoreCluster, CoreText, CoreBadge, CoreButton, CoreProgress,
  CoreIcon, useToast,
} from '@andregutierrez/core-ui'
import PdSubHead from '@/components/PdSubHead.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdEntrevistaDrawer from '@/components/PdEntrevistaDrawer.vue'
import { useTemaStore } from '@/store/tema'
import { useColecao } from '@/composables/useColecao'

const toast = useToast()
const tema = useTemaStore()
const roteiroCol = useColecao('roteiro')
const entrevistasCol = useColecao('entrevistas')

const entrevistaCode = ref<string | null>(null)
const entrevistaOpen = ref(false)

function abrirEntrevista(code: string) {
  entrevistaCode.value = code
  entrevistaOpen.value = true
}
function aprovarRoteiro() {
  tema.aprovarRoteiro()
  toast.success('Roteiro aprovado (HITL) — liberado para campo.')
}
function confirmarSaturacao() {
  tema.confirmarSaturacao()
  toast.success('Saturação confirmada (HITL) — campo encerrado.')
}
function entrevistaTone(st: string) {
  return st === 'codificada' ? 'success' : st === 'capturada' ? 'info' : 'neutral'
}
</script>

<template>
  <CoreStack gap="md">
    <PdSubHead title="Pesquisa Qualitativa" subtitle="Roteiro a partir de lacunas e premissas frágeis; campo até a saturação; codificação em temas." />

    <!-- roteiro -->
    <PdColecaoIA
      :title="`Roteiro de entrevista · v${tema.roteiro.v}`" icon="ListChecks" :count="tema.roteiro.qs.length"
      :suggestions="roteiroCol.suggestions.value" :fields="roteiroCol.fields" :messages="roteiroCol.messages.value"
      :sending="roteiroCol.sending.value" :info-description="roteiroCol.info"
      @accept="roteiroCol.aceitar" @dismiss="roteiroCol.descartar" @accept-all="roteiroCol.aceitarTodas"
      @add="roteiroCol.adicionar" @ask="roteiroCol.perguntar"
    >
      <CoreListRow v-for="(q, i) in tema.roteiro.qs" :key="i" flat>
        <CoreText variant="body" weight="medium" as="span">{{ q.q }}</CoreText>
        <template #end>
          <CoreBadge :tone="q.tipo === 'premissa' ? 'warning' : 'info'" size="xs">
            {{ (q.tipo === 'premissa' ? 'premissa-alvo ' : 'lacuna-alvo ') + q.alvo }}
          </CoreBadge>
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <CoreCluster gap="sm" align="center">
      <CoreIcon name="ShieldCheck" :size="15" class="text-ink-3" />
      <CoreText variant="caption" tone="muted">Aprovação HITL libera o roteiro para campo.</CoreText>
      <span class="flex-1" />
      <CoreBadge v-if="tema.roteiro.aprovado" tone="success" size="sm">aprovado p/ campo</CoreBadge>
      <CoreButton v-else variant="primary" size="sm" @click="aprovarRoteiro">Aprovar roteiro</CoreButton>
    </CoreCluster>

    <!-- entrevistas -->
    <PdColecaoIA
      title="Entrevistas" icon="Mic" :count="tema.entrevistas.length"
      :suggestions="entrevistasCol.suggestions.value" :fields="entrevistasCol.fields" :messages="entrevistasCol.messages.value"
      :sending="entrevistasCol.sending.value" :info-description="entrevistasCol.info"
      @accept="entrevistasCol.aceitar" @dismiss="entrevistasCol.descartar" @accept-all="entrevistasCol.aceitarTodas"
      @add="entrevistasCol.adicionar" @ask="entrevistasCol.perguntar"
    >
      <CoreListRow v-for="e in tema.entrevistas" :key="e.code" flat clickable @click="abrirEntrevista(e.code)">
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ e.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreText variant="body" weight="medium" as="span">{{ e.p }}</CoreText>
          <CoreText v-if="e.temas.length" variant="mono" tone="subtle" as="span">temas: {{ e.temas.join(' · ') }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge :tone="entrevistaTone(e.st)" size="xs">{{ e.st }}</CoreBadge>
          <CoreIcon name="ChevronRight" :size="14" class="text-ink-4" />
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <!-- saturação -->
    <CorePanel icon="Gauge" title="Saturação · detectar-saturacao (reporta, não decide)" padding="md">
      <CoreStack gap="sm">
        <CoreProgress :value="tema.saturacao" tone="brand" />
        <CoreCluster gap="sm" align="center">
          <CoreText variant="caption" tone="muted">novidade temática caindo — {{ tema.saturacao }}%</CoreText>
          <span class="flex-1" />
          <CoreBadge v-if="tema.satConf" tone="success" size="sm">saturação confirmada</CoreBadge>
          <CoreButton v-else variant="primary" size="sm" @click="confirmarSaturacao">Confirmar saturação</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CorePanel>

    <PdEntrevistaDrawer v-model:open="entrevistaOpen" :code="entrevistaCode" />
  </CoreStack>
</template>
