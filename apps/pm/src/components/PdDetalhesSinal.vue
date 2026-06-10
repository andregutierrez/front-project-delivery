<script setup lang="ts">
import { ref } from 'vue'
import {
  CoreDrawer,
  CoreStack,
  CoreCluster,
  CoreGrid,
  CoreText,
  CoreBadge,
  CoreDivider,
  CoreButton,
  CoreField,
  CoreInput,
  CoreTextarea,
  CoreSelect,
} from '@andregutierrez/core-ui'
import { useToast } from 'primevue/usetoast'
import type { SinalPm } from '@/types/domain'
import { useSinaisPmStore } from '@/stores/sinaisPm'
import { relativeTime } from '@/utils/relativeTime'
import { SOURCE_TONE, SOURCE_LABEL, STATE_TONE, STATE_LABEL } from '@/types/sinalLabels'

const props = defineProps<{
  sinal: SinalPm | null
  visible: boolean
}>()

const emit = defineEmits<{ fechar: [] }>()

const sinaisStore = useSinaisPmStore()
const toast = useToast()

function onDrawer(v: boolean) {
  if (!v) emit('fechar')
}

// opções de select
const TREND_OPTS = [
  { value: 'Rising', label: 'Crescente' },
  { value: 'Stable', label: 'Estável' },
  { value: 'Falling', label: 'Decrescente' },
  { value: 'Indeterminate', label: 'Indeterminado' },
]
const REACH_OPTS = [
  { value: 'Low', label: 'Baixo' },
  { value: 'Medium', label: 'Médio' },
  { value: 'High', label: 'Alto' },
]
const CONF_OPTS = [
  { value: 'Low', label: 'Baixa' },
  { value: 'Medium', label: 'Média' },
  { value: 'High', label: 'Alta' },
]

// --- Gate A: aba ativa ---
type GateAAction = 'triar' | 'descartar' | 'arquivar'
const gateAAtivo = ref<GateAAction>('triar')

// --- Triar ---
const triandoRationale = ref('')
const triando = ref(false)
async function triar() {
  if (!props.sinal || !triandoRationale.value.trim()) return
  triando.value = true
  const ok = await sinaisStore.triar(props.sinal.key, triandoRationale.value.trim())
  triando.value = false
  if (ok) {
    toast.add({ severity: 'success', summary: 'Sinal triado', detail: `${props.sinal.code} movido para Triado.`, life: 4000 })
    triandoRationale.value = ''
    emit('fechar')
  } else {
    toast.add({ severity: 'error', summary: 'Erro ao triar', detail: 'Tente novamente.', life: 5000 })
  }
}

// --- Promover ---
const promovendo = ref(false)
const snap = ref({
  recurrenceOccurrences: 1,
  recurrencePeriod: '',
  recurrenceSources: '',
  recurrenceTrend: 'Stable',
  dimensionReach: 'Medium',
  dimensionConfidence: 'Medium',
  dimensionBasis: '',
  gaps: '',
  capturedAt: null as string | null,
})
const promoverRationale = ref('')
async function promover() {
  if (!props.sinal) return
  promovendo.value = true
  const ok = await sinaisStore.promover(props.sinal.key, snap.value, promoverRationale.value.trim())
  promovendo.value = false
  if (ok) {
    toast.add({ severity: 'success', summary: 'Sinal promovido', detail: `${props.sinal.code} movido para Promovido.`, life: 4000 })
    emit('fechar')
  } else {
    toast.add({ severity: 'error', summary: 'Erro ao promover', detail: 'Tente novamente.', life: 5000 })
  }
}

// --- Descartar ---
const descartandoReason = ref('')
const descartandoRationale = ref('')
const descartando = ref(false)
async function descartar() {
  if (!props.sinal || !descartandoReason.value.trim() || !descartandoRationale.value.trim()) return
  descartando.value = true
  const ok = await sinaisStore.descartar(props.sinal.key, descartandoReason.value.trim(), descartandoRationale.value.trim())
  descartando.value = false
  if (ok) {
    toast.add({ severity: 'info', summary: 'Sinal descartado', detail: `${props.sinal.code} foi descartado.`, life: 4000 })
    descartandoReason.value = ''
    descartandoRationale.value = ''
    emit('fechar')
  } else {
    toast.add({ severity: 'error', summary: 'Erro ao descartar', detail: 'Tente novamente.', life: 5000 })
  }
}

// --- Arquivar (Park) ---
const arquivandoReason = ref('')
const arquivandoRationale = ref('')
const arquivando = ref(false)
async function arquivar() {
  if (!props.sinal || !arquivandoReason.value.trim() || !arquivandoRationale.value.trim()) return
  arquivando.value = true
  const ok = await sinaisStore.estacionar(props.sinal.key, arquivandoReason.value.trim(), arquivandoRationale.value.trim())
  arquivando.value = false
  if (ok) {
    toast.add({ severity: 'success', summary: 'Sinal arquivado', detail: `${props.sinal.code} foi arquivado para rodada futura.`, life: 4000 })
    arquivandoReason.value = ''
    arquivandoRationale.value = ''
    emit('fechar')
  } else {
    toast.add({ severity: 'error', summary: 'Erro ao arquivar', detail: 'Tente novamente.', life: 5000 })
  }
}
</script>

<template>
  <CoreDrawer :model-value="visible && !!sinal" side="right" size="md" @update:model-value="onDrawer">
    <template #header>
      <CoreCluster v-if="sinal" align="center" gap="xs" wrap>
        <CoreText variant="mono" tone="subtle" as="span">{{ sinal.code }}</CoreText>
        <CoreBadge :tone="SOURCE_TONE[sinal.source]" size="xs">{{ SOURCE_LABEL[sinal.source] }}</CoreBadge>
        <CoreBadge :tone="STATE_TONE[sinal.state]" size="sm">{{ STATE_LABEL[sinal.state] }}</CoreBadge>
      </CoreCluster>
    </template>

    <CoreStack v-if="sinal" gap="md">
      <CoreStack gap="xs">
        <CoreText variant="caption" tone="muted">Título</CoreText>
        <CoreText variant="h4">{{ sinal.title }}</CoreText>
      </CoreStack>

      <CoreDivider />

      <CoreStack gap="xs">
        <CoreText variant="caption" tone="muted">Dor relatada</CoreText>
        <CoreText variant="body">{{ sinal.pain }}</CoreText>
      </CoreStack>

      <CoreDivider />

      <CoreStack gap="xs">
        <CoreText variant="caption" tone="muted">Pedido literal</CoreText>
        <CoreText variant="body">{{ sinal.literalRequest }}</CoreText>
      </CoreStack>

      <CoreDivider />

      <CoreCluster align="start" gap="xl">
        <CoreStack gap="xs">
          <CoreText variant="caption" tone="muted">Ocorrências</CoreText>
          <CoreText variant="h4">{{ sinal.occurrenceCount }}</CoreText>
        </CoreStack>
        <CoreStack gap="xs">
          <CoreText variant="caption" tone="muted">Capturado</CoreText>
          <CoreText variant="body">{{ relativeTime(sinal.createdAt) }}</CoreText>
        </CoreStack>
      </CoreCluster>

      <!-- Gate A: Candidate -->
      <template v-if="sinal.state === 'Candidate'">
        <CoreDivider />
        <CoreStack gap="sm">
          <CoreCluster gap="xs">
            <CoreButton :variant="gateAAtivo === 'triar' ? 'primary' : 'secondary'" @click="gateAAtivo = 'triar'">Triar</CoreButton>
            <CoreButton :variant="gateAAtivo === 'arquivar' ? 'primary' : 'secondary'" @click="gateAAtivo = 'arquivar'">Arquivar</CoreButton>
            <CoreButton :variant="gateAAtivo === 'descartar' ? 'danger' : 'secondary'" @click="gateAAtivo = 'descartar'">Descartar</CoreButton>
          </CoreCluster>

          <!-- Triar -->
          <CoreStack v-if="gateAAtivo === 'triar'" gap="sm">
            <CoreField label="Justificativa" required>
              <CoreTextarea v-model="triandoRationale" :rows="3" placeholder="Justificativa para triagem…" />
            </CoreField>
            <CoreButton variant="primary" icon-right="ArrowRight" :disabled="!triandoRationale.trim()" :loading="triando" @click="triar">Triar</CoreButton>
          </CoreStack>

          <!-- Arquivar -->
          <CoreStack v-else-if="gateAAtivo === 'arquivar'" gap="sm">
            <CoreField label="Motivo" required>
              <CoreInput v-model="arquivandoReason" placeholder="ex.: sem janela agora, fora do trimestre" />
            </CoreField>
            <CoreField label="Justificativa" required>
              <CoreTextarea v-model="arquivandoRationale" :rows="2" placeholder="Justificativa para arquivar…" />
            </CoreField>
            <CoreButton variant="secondary" icon-right="Archive" :disabled="!arquivandoReason.trim() || !arquivandoRationale.trim()" :loading="arquivando" @click="arquivar">Arquivar</CoreButton>
          </CoreStack>

          <!-- Descartar -->
          <CoreStack v-else-if="gateAAtivo === 'descartar'" gap="sm">
            <CoreField label="Motivo" required>
              <CoreInput v-model="descartandoReason" placeholder="ex.: sem recorrência, fora do escopo" />
            </CoreField>
            <CoreField label="Justificativa" required>
              <CoreTextarea v-model="descartandoRationale" :rows="2" placeholder="Justificativa para descartar…" />
            </CoreField>
            <CoreButton variant="danger" icon-right="Trash2" :disabled="!descartandoReason.trim() || !descartandoRationale.trim()" :loading="descartando" @click="descartar">Descartar</CoreButton>
          </CoreStack>
        </CoreStack>
      </template>

      <!-- Gate A: Triaged → promover -->
      <template v-if="sinal.state === 'Triaged'">
        <CoreDivider />
        <CoreStack gap="sm">
          <CoreText variant="caption" weight="medium">Promover sinal</CoreText>

          <CoreField label="Ocorrências (contagem)">
            <CoreInput v-model="snap.recurrenceOccurrences" type="number" :min="1" />
          </CoreField>
          <CoreField label="Período de recorrência">
            <CoreInput v-model="snap.recurrencePeriod" placeholder="ex.: últimos 30 dias" />
          </CoreField>
          <CoreField label="Fontes de recorrência">
            <CoreInput v-model="snap.recurrenceSources" placeholder="ex.: suporte, vendas" />
          </CoreField>
          <CoreField label="Tendência">
            <CoreSelect v-model="snap.recurrenceTrend" :options="TREND_OPTS" />
          </CoreField>

          <CoreGrid :columns="2" gap="sm">
            <CoreField label="Alcance">
              <CoreSelect v-model="snap.dimensionReach" :options="REACH_OPTS" />
            </CoreField>
            <CoreField label="Confiança">
              <CoreSelect v-model="snap.dimensionConfidence" :options="CONF_OPTS" />
            </CoreField>
          </CoreGrid>

          <CoreField label="Base de evidência">
            <CoreTextarea v-model="snap.dimensionBasis" :rows="2" placeholder="Descreva as evidências…" />
          </CoreField>
          <CoreField label="Lacunas de conhecimento">
            <CoreTextarea v-model="snap.gaps" :rows="2" placeholder="O que ainda não sabemos…" />
          </CoreField>
          <CoreField label="Justificativa">
            <CoreTextarea v-model="promoverRationale" :rows="2" placeholder="Por que promover agora?" />
          </CoreField>

          <CoreButton variant="primary" icon-right="ArrowRight" :loading="promovendo" @click="promover">Promover</CoreButton>
        </CoreStack>
      </template>
    </CoreStack>
  </CoreDrawer>
</template>
