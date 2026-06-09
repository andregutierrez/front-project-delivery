<script setup lang="ts">
import { ref } from 'vue'
import {
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreDivider,
  CoreButton,
  CoreScrollArea,
} from '@andregutierrez/core-ui'
import { useToast } from 'primevue/usetoast'
import type { SinalPm, SinalSource, SinalState } from '@/types/domain'
import { useSinaisPmStore } from '@/stores/sinaisPm'

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

const SOURCE_TONE: Record<SinalSource, BadgeTone> = {
  Monitored:   'info',
  Spontaneous: 'warning',
  Combined:    'brand',
}
const SOURCE_LABEL: Record<SinalSource, string> = {
  Monitored:   'Monitorado',
  Spontaneous: 'Espontâneo',
  Combined:    'Combinado',
}
const STATE_TONE: Record<SinalState, BadgeTone> = {
  Candidate: 'neutral',
  Triaged:   'info',
  Discarded: 'danger',
  Merged:    'neutral',
  Parked:    'neutral',
  Promoted:  'success',
}
const STATE_LABEL: Record<SinalState, string> = {
  Candidate: 'Candidato',
  Triaged:   'Triado',
  Discarded: 'Descartado',
  Merged:    'Fundido',
  Parked:    'Estacionado',
  Promoted:  'Promovido',
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `há ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days} dia${days !== 1 ? 's' : ''}`
  const months = Math.floor(days / 30)
  return `há ${months} mês${months !== 1 ? 'es' : ''}`
}

const props = defineProps<{
  sinal: SinalPm | null
  visible: boolean
}>()

const emit = defineEmits<{ fechar: [] }>()

const sinaisStore = useSinaisPmStore()
const toast = useToast()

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

const inputStyle = {
  width: '100%',
  padding: '6px 10px',
  fontSize: '13px',
  border: '1px solid var(--core-border, #e5e7eb)',
  borderRadius: '6px',
  background: 'var(--core-paper-2, #f9fafb)',
  color: 'var(--core-text, #111827)',
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box' as const,
}

const selectStyle = { ...inputStyle, cursor: 'pointer' }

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
  <Teleport to="body">
    <Transition name="fade-backdrop">
      <div
        v-if="visible && sinal"
        :style="{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.25)',
          zIndex: 55,
        }"
        @click="$emit('fechar')"
      />
    </Transition>

    <Transition name="slide-right">
      <div
        v-if="visible && sinal"
        :style="{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '440px',
          maxWidth: '100vw',
          background: 'var(--core-paper, #ffffff)',
          borderLeft: '1px solid var(--core-border, #e5e7eb)',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
          zIndex: 56,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }"
      >
        <!-- cabeçalho -->
        <CoreCluster
          align="center"
          justify="between"
          gap="sm"
          :style="{
            padding: '12px 16px',
            borderBottom: '1px solid var(--core-border, #e5e7eb)',
            flexShrink: 0,
          }"
        >
          <CoreCluster align="center" gap="xs" wrap>
            <CoreText variant="mono" tone="subtle">{{ sinal.code }}</CoreText>
            <CoreBadge :tone="SOURCE_TONE[sinal.source]" size="xs">
              {{ SOURCE_LABEL[sinal.source] }}
            </CoreBadge>
            <CoreBadge :tone="STATE_TONE[sinal.state]" size="sm">
              {{ STATE_LABEL[sinal.state] }}
            </CoreBadge>
          </CoreCluster>
          <CoreButton variant="secondary" icon-left="X" @click="$emit('fechar')" />
        </CoreCluster>

        <!-- corpo rolável -->
        <CoreScrollArea max-height="calc(100vh - 57px)" padding="none">
          <CoreStack gap="md" :style="{ padding: '20px' }">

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

            <!-- ações de transição de estado — Gate A -->
            <template v-if="sinal.state === 'Candidate'">
              <CoreDivider />
              <CoreStack gap="sm">
                <!-- seletor de ação -->
                <CoreCluster gap="xs">
                  <CoreButton
                    :variant="gateAAtivo === 'triar' ? 'primary' : 'secondary'"
                    @click="gateAAtivo = 'triar'"
                  >Triar</CoreButton>
                  <CoreButton
                    :variant="gateAAtivo === 'arquivar' ? 'primary' : 'secondary'"
                    @click="gateAAtivo = 'arquivar'"
                  >Arquivar</CoreButton>
                  <CoreButton
                    :variant="gateAAtivo === 'descartar' ? 'danger' : 'secondary'"
                    @click="gateAAtivo = 'descartar'"
                  >Descartar</CoreButton>
                </CoreCluster>

                <!-- Triar -->
                <CoreStack v-if="gateAAtivo === 'triar'" gap="xs">
                  <textarea
                    v-model="triandoRationale"
                    placeholder="Justificativa para triagem…"
                    rows="3"
                    :style="{ ...inputStyle, resize: 'vertical' }"
                  />
                  <CoreButton
                    variant="primary"
                    icon-right="ArrowRight"
                    :disabled="!triandoRationale.trim() || triando"
                    @click="triar"
                  >{{ triando ? 'Triando…' : 'Triar' }}</CoreButton>
                </CoreStack>

                <!-- Arquivar -->
                <CoreStack v-else-if="gateAAtivo === 'arquivar'" gap="xs">
                  <input
                    v-model="arquivandoReason"
                    placeholder="Motivo (ex.: sem janela agora, fora do trimestre)"
                    :style="inputStyle"
                  />
                  <textarea
                    v-model="arquivandoRationale"
                    placeholder="Justificativa para arquivar…"
                    rows="2"
                    :style="{ ...inputStyle, resize: 'vertical' }"
                  />
                  <CoreButton
                    variant="secondary"
                    icon-right="Archive"
                    :disabled="!arquivandoReason.trim() || !arquivandoRationale.trim() || arquivando"
                    @click="arquivar"
                  >{{ arquivando ? 'Arquivando…' : 'Arquivar' }}</CoreButton>
                </CoreStack>

                <!-- Descartar -->
                <CoreStack v-else-if="gateAAtivo === 'descartar'" gap="xs">
                  <input
                    v-model="descartandoReason"
                    placeholder="Motivo (ex.: sem recorrência, fora do escopo)"
                    :style="inputStyle"
                  />
                  <textarea
                    v-model="descartandoRationale"
                    placeholder="Justificativa para descartar…"
                    rows="2"
                    :style="{ ...inputStyle, resize: 'vertical' }"
                  />
                  <CoreButton
                    variant="danger"
                    icon-right="Trash2"
                    :disabled="!descartandoReason.trim() || !descartandoRationale.trim() || descartando"
                    @click="descartar"
                  >{{ descartando ? 'Descartando…' : 'Descartar' }}</CoreButton>
                </CoreStack>
              </CoreStack>
            </template>

            <template v-if="sinal.state === 'Triaged'">
              <CoreDivider />
              <CoreStack gap="sm">
                <CoreText variant="caption" weight="medium">Promover sinal</CoreText>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Ocorrências (contagem)</CoreText>
                  <input
                    v-model.number="snap.recurrenceOccurrences"
                    type="number"
                    min="1"
                    :style="inputStyle"
                  />
                </CoreStack>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Período de recorrência</CoreText>
                  <input v-model="snap.recurrencePeriod" placeholder="ex.: últimos 30 dias" :style="inputStyle" />
                </CoreStack>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Fontes de recorrência</CoreText>
                  <input v-model="snap.recurrenceSources" placeholder="ex.: suporte, vendas" :style="inputStyle" />
                </CoreStack>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Tendência</CoreText>
                  <select v-model="snap.recurrenceTrend" :style="selectStyle">
                    <option value="Rising">Crescente</option>
                    <option value="Stable">Estável</option>
                    <option value="Falling">Decrescente</option>
                    <option value="Indeterminate">Indeterminado</option>
                  </select>
                </CoreStack>

                <CoreCluster gap="sm">
                  <CoreStack gap="xs" :style="{ flex: 1 }">
                    <CoreText variant="caption" tone="muted">Alcance</CoreText>
                    <select v-model="snap.dimensionReach" :style="selectStyle">
                      <option value="Low">Baixo</option>
                      <option value="Medium">Médio</option>
                      <option value="High">Alto</option>
                    </select>
                  </CoreStack>
                  <CoreStack gap="xs" :style="{ flex: 1 }">
                    <CoreText variant="caption" tone="muted">Confiança</CoreText>
                    <select v-model="snap.dimensionConfidence" :style="selectStyle">
                      <option value="Low">Baixa</option>
                      <option value="Medium">Média</option>
                      <option value="High">Alta</option>
                    </select>
                  </CoreStack>
                </CoreCluster>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Base de evidência</CoreText>
                  <textarea
                    v-model="snap.dimensionBasis"
                    placeholder="Descreva as evidências…"
                    rows="2"
                    :style="{ ...inputStyle, resize: 'vertical' }"
                  />
                </CoreStack>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Lacunas de conhecimento</CoreText>
                  <textarea
                    v-model="snap.gaps"
                    placeholder="O que ainda não sabemos…"
                    rows="2"
                    :style="{ ...inputStyle, resize: 'vertical' }"
                  />
                </CoreStack>

                <CoreStack gap="xs">
                  <CoreText variant="caption" tone="muted">Justificativa</CoreText>
                  <textarea
                    v-model="promoverRationale"
                    placeholder="Por que promover agora?"
                    rows="2"
                    :style="{ ...inputStyle, resize: 'vertical' }"
                  />
                </CoreStack>

                <CoreButton
                  variant="primary"
                  icon-right="ArrowRight"
                  :disabled="promovendo"
                  @click="promover"
                >
                  {{ promovendo ? 'Promovendo…' : 'Promover' }}
                </CoreButton>
              </CoreStack>
            </template>

          </CoreStack>
        </CoreScrollArea>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-backdrop-enter-active,
.fade-backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.fade-backdrop-enter-from,
.fade-backdrop-leave-to {
  opacity: 0;
}
.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.25s ease;
}
.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
}
</style>
