<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreGrid,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreEmpty,
  CoreCallout,
  CoreDivider,
  CoreField,
  CoreInput,
  CoreTextarea,
  CoreSelect,
  CoreCheckbox,
  CoreTimeline,
  CoreMetaPill,
  CoreSidebarItem,
  CoreDataTable,
} from '@andregutierrez/core-ui'
import PdPanel from '@/components/PdPanel.vue'
import PdListRow from '@/components/PdListRow.vue'
import type { TimelineEvent, Column } from '@andregutierrez/core-ui'
import { useDossiesStore } from '@/stores/dossies'
import { useEntrevistasStore } from '@/stores/entrevistas'
import type { DossieDetalhe, EntrevistaResumo } from '@/types/domain'

const route = useRoute()
const router = useRouter()
const dossiesStore = useDossiesStore()
const entrevistasStore = useEntrevistasStore()

const dossie = ref<DossieDetalhe | null>(null)
const loading = ref(true)
const notFound = ref(false)
const entrevistas = ref<EntrevistaResumo[]>([])

// ── índice lateral (scrollspy) ─────────────────────────────────────────
const activeSec = ref('problema')
let spy: IntersectionObserver | null = null

function goToSec(id: string) {
  activeSec.value = id
  document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function setupSpy() {
  spy?.disconnect()
  spy = new IntersectionObserver(
    entries => {
      for (const e of entries) {
        if (e.isIntersecting) activeSec.value = e.target.id.replace('sec-', '')
      }
    },
    { rootMargin: '-15% 0px -75% 0px', threshold: 0 },
  )
  ;['problema', 'stakeholders', 'entrevistas', 'material', 'jornada'].forEach(id => {
    const el = document.getElementById(`sec-${id}`)
    if (el) spy!.observe(el)
  })
}
onBeforeUnmount(() => spy?.disconnect())

onMounted(async () => {
  const key = route.params.key as string
  const result = await dossiesStore.buscar(key)
  if (!result) notFound.value = true
  else {
    dossie.value = result
    entrevistas.value = await entrevistasStore.buscarPorDossie(result.key)
  }
  loading.value = false
  await nextTick()
  setupSpy()
})

// ── formatação ────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}
function fmtShort(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ── mapas de tom/rótulo ─────────────────────────────────────────────────────
type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const CONFIDENCE_TONE: Record<string, Tone> = { Low: 'warning', Medium: 'info', High: 'success' }
const CONFIDENCE_LABEL: Record<string, string> = { Low: 'Baixa', Medium: 'Média', High: 'Alta' }

const INVOLVEMENT_LABEL: Record<string, string> = {
  FeelsThePain: 'Sente a dor',
  Decides: 'Decide',
  Operates: 'Opera',
  AffectedOnTheSide: 'Afetado indiretamente',
}
const INVOLVEMENT_OPTIONS = [
  { value: 'FeelsThePain', label: 'Sente a dor' },
  { value: 'Decides', label: 'Decide' },
  { value: 'Operates', label: 'Opera' },
  { value: 'AffectedOnTheSide', label: 'Afetado indiretamente' },
]

const ENTREVISTA_STATE_LABEL: Record<string, string> = { Captured: 'Transcrição aberta', Coded: 'Codificada' }
const ENTREVISTA_STATE_TONE: Record<string, Tone> = { Captured: 'info', Coded: 'success' }

const ENTREVISTA_COLS: Column<EntrevistaResumo>[] = [
  { key: 'code', label: 'Código', mono: true, width: '92px' },
  { key: 'participantProfileDescription', label: 'Participante' },
  { key: 'state', label: 'Estado', width: '132px' },
  { key: 'interviewDate', label: 'Data', width: '110px' },
  { key: 'channel', label: 'Canal', width: '120px' },
]

// ── jornada como timeline ────────────────────────────────────────────────────
const journeyEvents = computed<TimelineEvent[]>(() =>
  (dossie.value?.journeySteps ?? []).map(s => ({
    key: String(s.order),
    icon: s.friction ? 'TriangleAlert' : 'Circle',
    tone: s.friction ? 'warning' : 'neutral',
    title: s.description,
    sub: `${s.actor} · ${s.tool}`,
    meta: s.origin,
  })),
)
const frictionByOrder = computed<Record<string, string>>(() =>
  Object.fromEntries(
    (dossie.value?.journeySteps ?? [])
      .filter(s => s.friction)
      .map(s => [String(s.order), s.friction as string]),
  ),
)

// ── cadeia de versões ────────────────────────────────────────────────────────
const temCadeiaVersoes = computed(() =>
  !!(dossie.value && (dossie.value.supersedesDossierKey || dossie.value.supersededByDossierKey || dossie.value.revisionReasonDescription)),
)

// ── formulário de stakeholder ────────────────────────────────────────────────
const formStakeholderAberto = ref(false)
const novoAtor = ref('')
const novoEnvolvimento = ref<string | number | null>(null)
const temEvidencia = ref(false)
const novaEvidencia = ref('')
const salvandoStakeholder = ref(false)
const erroStakeholder = ref<string | null>(null)
const removendoStakeholderKey = ref<string | null>(null)

function fecharFormStakeholder() {
  formStakeholderAberto.value = false
  novoAtor.value = ''
  novoEnvolvimento.value = null
  temEvidencia.value = false
  novaEvidencia.value = ''
  erroStakeholder.value = null
  salvandoStakeholder.value = false
}

const formularioValido = () =>
  novoAtor.value.trim().length > 0 &&
  !!novoEnvolvimento.value &&
  (!temEvidencia.value || novaEvidencia.value.trim().length > 0)

async function salvarStakeholder() {
  if (!dossie.value) return
  salvandoStakeholder.value = true
  erroStakeholder.value = null
  try {
    const ok = await dossiesStore.adicionarStakeholder(
      dossie.value.key,
      novoAtor.value.trim(),
      String(novoEnvolvimento.value),
      temEvidencia.value ? novaEvidencia.value.trim() : undefined,
    )
    if (ok) {
      fecharFormStakeholder()
      const fresh = await dossiesStore.buscar(dossie.value.key)
      if (fresh) dossie.value = fresh
    } else {
      erroStakeholder.value = 'Não foi possível adicionar o stakeholder. Tente novamente.'
    }
  } finally {
    salvandoStakeholder.value = false
  }
}

async function removerStakeholder(stakeholderKey: string) {
  if (!dossie.value) return
  removendoStakeholderKey.value = stakeholderKey
  const ok = await dossiesStore.removerStakeholder(dossie.value.key, stakeholderKey)
  if (ok) {
    dossie.value.stakeholders = dossie.value.stakeholders.filter(s => s.key !== stakeholderKey)
  }
  removendoStakeholderKey.value = null
}

// ── formulário de entrevista ─────────────────────────────────────────────────
const formEntrevistaAberto = ref(false)
const novoEntrevistadoPerfil = ref('')
const novoEntrevistaCanal = ref('')
const novoEntrevistaData = ref('')
const salvandoEntrevista = ref(false)
const erroEntrevista = ref<string | null>(null)

function fecharFormEntrevista() {
  formEntrevistaAberto.value = false
  novoEntrevistadoPerfil.value = ''
  novoEntrevistaCanal.value = ''
  novoEntrevistaData.value = ''
  erroEntrevista.value = null
  salvandoEntrevista.value = false
}

const formularioEntrevistaValido = () =>
  novoEntrevistadoPerfil.value.trim().length > 0 && novoEntrevistaData.value.length > 0

async function salvarEntrevista() {
  if (!dossie.value) return
  salvandoEntrevista.value = true
  erroEntrevista.value = null
  try {
    const result = await entrevistasStore.registrar({
      dossierKey: dossie.value.key,
      dossierCode: dossie.value.code,
      dossierTitle: dossie.value.title,
      participantProfileDescription: novoEntrevistadoPerfil.value.trim(),
      channel: novoEntrevistaCanal.value.trim() || null,
      interviewDate: novoEntrevistaData.value,
    })
    if (result) {
      fecharFormEntrevista()
      entrevistas.value = await entrevistasStore.buscarPorDossie(dossie.value.key)
    } else {
      erroEntrevista.value = 'Não foi possível registrar a entrevista. Tente novamente.'
    }
  } finally {
    salvandoEntrevista.value = false
  }
}
</script>

<template>
  <CorePageHeader eyebrow="F01 · Descoberta · Imersão" :title="dossie?.title ?? '…'">
    <template #actions>
      <CoreCluster gap="sm" align="center" :wrap="false">
        <CoreBadge v-if="dossie" :tone="dossie.state === 'Validated' ? 'success' : 'warning'" dot>
          {{ dossie.state === 'Validated' ? 'Validado' : 'Rascunho' }}
        </CoreBadge>
        <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/dossies')">Voltar</CoreButton>
      </CoreCluster>
    </template>
    <template #meta>
      <CoreCluster v-if="dossie" gap="sm" align="center">
        <CoreText variant="mono" tone="subtle" as="span">{{ dossie.code }}</CoreText>
        <CoreBadge tone="neutral" size="xs">v{{ dossie.version }}</CoreBadge>
        <CoreMetaPill label="Sinal" :value="dossie.promotedSignal.signalCode" />
        <CoreMetaPill label="Aberto" :value="fmtShort(dossie.openedAt)" />
        <CoreMetaPill label="Atualizado" :value="fmtShort(dossie.updatedAt)" />
      </CoreCluster>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreEmpty v-if="loading" icon="LoaderCircle" title="Carregando dossiê…" />
      <CoreEmpty
        v-else-if="notFound"
        icon="CircleAlert"
        title="Dossiê não encontrado"
        description="O dossiê pode ter sido removido ou a URL está incorreta."
      />

      <CoreGrid v-else-if="dossie" :columns="'184px minmax(0, 1fr) 324px'" gap="md" class="items-start">
        <!-- ── COLUNA PRINCIPAL ──────────────────────────────────────────── -->
        <CoreStack as="nav" gap="xs" class="sticky top-4 self-start">
          <CoreText variant="overline" tone="subtle" class="px-2 pb-1">Índice</CoreText>
          <CoreSidebarItem icon="Target" label="Problema" :active="activeSec === 'problema'" @click="goToSec('problema')" />
          <CoreSidebarItem icon="Users" label="Stakeholders" :count="dossie.stakeholders.length" :active="activeSec === 'stakeholders'" @click="goToSec('stakeholders')" />
          <CoreSidebarItem icon="Mic" label="Entrevistas" :count="entrevistas.length" :active="activeSec === 'entrevistas'" @click="goToSec('entrevistas')" />
          <CoreSidebarItem icon="BookOpen" label="Material-fonte" :count="dossie.sourceMaterials.length" :active="activeSec === 'material'" @click="goToSec('material')" />
          <CoreSidebarItem icon="GitBranch" label="Jornada as-is" :active="activeSec === 'jornada'" @click="goToSec('jornada')" />
        </CoreStack>

        <CoreStack gap="md">
          <!-- Problema articulado -->
          <PdPanel id="sec-problema" icon="Target" title="Problema articulado" :code="dossie.promotedSignal.signalCode" accent="brand" padding="md">
            <CoreStack gap="sm">
              <CoreText variant="body">{{ dossie.promotedSignal.pain }}</CoreText>
              <CoreDivider />
              <CoreStack gap="xs">
                <CoreText variant="overline" tone="subtle">Pedido literal</CoreText>
                <CoreText variant="body" tone="muted">“{{ dossie.promotedSignal.literalRequest }}”</CoreText>
              </CoreStack>
            </CoreStack>
          </PdPanel>

          <!-- Stakeholders -->
          <PdPanel id="sec-stakeholders" icon="Users" title="Stakeholders" :count="dossie.stakeholders.length" code="stakeholder_get_v1" padding="none">
            <template #actions>
              <CoreButton
                v-if="dossie.state === 'Drafting' && !formStakeholderAberto"
                size="sm" icon-left="UserPlus"
                @click="formStakeholderAberto = true"
              >Adicionar</CoreButton>
            </template>

            <CoreEmpty
              v-if="dossie.stakeholders.length === 0 && !formStakeholderAberto"
              icon="UserX"
              title="Nenhum stakeholder mapeado"
              description="Adicione quem sente a dor, decide ou opera no contexto deste tema."
            />

            <CoreStack gap="none">
              <PdListRow v-for="s in dossie.stakeholders" :key="s.key" flat>
                <CoreStack gap="xs">
                  <CoreCluster gap="xs">
                    <CoreText variant="body" weight="medium" as="span">{{ s.actorDescription }}</CoreText>
                    <CoreBadge :tone="s.evidenceStatus === 'EvidenceCited' ? 'success' : 'warning'" size="xs">
                      {{ s.evidenceStatus === 'EvidenceCited' ? 'Confirmado' : 'A confirmar' }}
                    </CoreBadge>
                  </CoreCluster>
                  <CoreText variant="caption" tone="muted" as="span">{{ INVOLVEMENT_LABEL[s.involvement] ?? s.involvement }}</CoreText>
                  <CoreText v-if="s.evidenceDescription" variant="caption" tone="subtle" as="span">“{{ s.evidenceDescription }}”</CoreText>
                </CoreStack>
                <template #actions>
                  <CoreButton
                    v-if="dossie.state === 'Drafting'"
                    variant="ghost" size="sm" icon-only="Trash2"
                    :loading="removendoStakeholderKey === s.key"
                    aria-label="Remover stakeholder"
                    @click="removerStakeholder(s.key)"
                  />
                </template>
              </PdListRow>
            </CoreStack>

            <CoreStack v-if="formStakeholderAberto" gap="sm" class="px-3.5 py-3 border-t border-line">
              <CoreText variant="overline" tone="subtle">Novo stakeholder</CoreText>
              <CoreField label="Ator / Papel" required>
                <CoreInput v-model="novoAtor" placeholder="Descreva quem é essa pessoa ou perfil" />
              </CoreField>
              <CoreField label="Envolvimento" required>
                <CoreSelect v-model="novoEnvolvimento" :options="INVOLVEMENT_OPTIONS" placeholder="Selecione…" />
              </CoreField>
              <CoreCheckbox v-model="temEvidencia" label="Tenho evidência (citação ou trecho)" />
              <CoreField v-if="temEvidencia" label="Evidência" required>
                <CoreTextarea v-model="novaEvidencia" :rows="3" placeholder="Citação ou trecho que confirma este stakeholder" />
              </CoreField>
              <CoreText v-if="erroStakeholder" variant="caption" tone="danger">{{ erroStakeholder }}</CoreText>
              <CoreCluster gap="xs" justify="end">
                <CoreButton variant="ghost" @click="fecharFormStakeholder">Cancelar</CoreButton>
                <CoreButton
                  variant="primary" icon-left="UserPlus"
                  :disabled="!formularioValido()" :loading="salvandoStakeholder"
                  @click="salvarStakeholder"
                >Adicionar</CoreButton>
              </CoreCluster>
            </CoreStack>
          </PdPanel>

          <!-- Entrevistas -->
          <PdPanel id="sec-entrevistas" icon="Mic" title="Entrevistas" :count="entrevistas.length" code="qualitative_transcript_get_v1" padding="none">
            <template #actions>
              <CoreButton
                v-if="dossie.state === 'Drafting' && !formEntrevistaAberto"
                size="sm" icon-left="Plus"
                @click="formEntrevistaAberto = true"
              >Registrar</CoreButton>
            </template>

            <CoreDataTable
              :rows="entrevistas"
              :columns="ENTREVISTA_COLS"
              row-key="key"
              :bordered="false"
              :hoverable="false"
              empty-icon="MicOff"
              empty-title="Nenhuma entrevista registrada"
              empty-description="Registre as pessoas a serem entrevistadas para este tema."
            >
              <template #cell-state="{ row }">
                <CoreBadge :tone="ENTREVISTA_STATE_TONE[row.state] ?? 'neutral'" size="xs">
                  {{ ENTREVISTA_STATE_LABEL[row.state] ?? row.state }}
                </CoreBadge>
              </template>
              <template #cell-interviewDate="{ row }">{{ fmtShort(row.interviewDate) }}</template>
              <template #cell-channel="{ row }">{{ row.channel ?? '—' }}</template>
              <template #row-actions>
                <CoreButton variant="ghost" size="sm" icon-left="Eye" aria-label="Ler transcrição">Ler</CoreButton>
              </template>
            </CoreDataTable>

            <CoreStack v-if="formEntrevistaAberto" gap="sm" class="px-3.5 py-3 border-t border-line">
              <CoreText variant="overline" tone="subtle">Nova entrevista</CoreText>
              <CoreField label="Perfil do entrevistado" required>
                <CoreInput v-model="novoEntrevistadoPerfil" placeholder="Ex.: PO de squad maduro, Líder de Operação" />
              </CoreField>
              <CoreGrid :columns="2" gap="sm">
                <CoreField label="Data" required>
                  <CoreInput v-model="novoEntrevistaData" type="date" />
                </CoreField>
                <CoreField label="Canal" optional>
                  <CoreInput v-model="novoEntrevistaCanal" placeholder="Ex.: Zoom, Presencial" />
                </CoreField>
              </CoreGrid>
              <CoreText v-if="erroEntrevista" variant="caption" tone="danger">{{ erroEntrevista }}</CoreText>
              <CoreCluster gap="xs" justify="end">
                <CoreButton variant="ghost" @click="fecharFormEntrevista">Cancelar</CoreButton>
                <CoreButton
                  variant="primary" icon-left="Mic"
                  :disabled="!formularioEntrevistaValido()" :loading="salvandoEntrevista"
                  @click="salvarEntrevista"
                >Registrar</CoreButton>
              </CoreCluster>
            </CoreStack>
          </PdPanel>

          <!-- Material-fonte -->
          <PdPanel id="sec-material" icon="BookOpen" title="Material-fonte" :count="dossie.sourceMaterials.length" code="source_material_get_v1" padding="none">
            <CoreEmpty
              v-if="dossie.sourceMaterials.length === 0"
              icon="FileSearch"
              title="Nenhum material coletado"
              description="Use a skill coletar-contexto-de-fontes para adicionar."
            />
            <CoreStack gap="none">
              <PdListRow v-for="(m, i) in dossie.sourceMaterials" :key="i" flat>
                <CoreStack gap="xs">
                  <CoreText variant="body" weight="medium" as="span">{{ m.origin }}</CoreText>
                  <CoreText variant="caption" tone="muted" as="span">{{ m.content }}</CoreText>
                </CoreStack>
                <template #end>
                  <CoreBadge :tone="CONFIDENCE_TONE[m.confidence] ?? 'neutral'" size="xs">
                    {{ CONFIDENCE_LABEL[m.confidence] ?? m.confidence }}
                  </CoreBadge>
                </template>
              </PdListRow>
            </CoreStack>
          </PdPanel>

          <!-- Jornada atual (as-is) — timeline -->
          <PdPanel id="sec-jornada" icon="GitBranch" title="Jornada atual (as-is)" :count="dossie.journeySteps.length" code="journey_get_v1" padding="md">
            <CoreEmpty
              v-if="dossie.journeySteps.length === 0"
              icon="Map"
              title="Jornada não mapeada"
              description="Use a skill mapear-jornada-atual para adicionar etapas."
            />
            <template v-else>
              <CoreTimeline :events="journeyEvents" aria-label="Jornada atual">
                <template #extra="{ event }">
                  <CoreText v-if="frictionByOrder[event.key]" variant="caption" tone="danger" as="span" class="block mt-1">
                    ⚠ {{ frictionByOrder[event.key] }}
                  </CoreText>
                </template>
              </CoreTimeline>

              <template v-if="dossie.journeyVariations.length">
                <CoreDivider spacing="sm" />
                <CoreStack gap="xs">
                  <CoreText variant="overline" tone="subtle">Variações observadas</CoreText>
                  <CoreText v-for="(v, i) in dossie.journeyVariations" :key="i" variant="caption" tone="muted" as="span">
                    • {{ v.description }}
                  </CoreText>
                </CoreStack>
              </template>
            </template>
          </PdPanel>
        </CoreStack>

        <!-- ── COLUNA LATERAL ────────────────────────────────────────────── -->
        <CoreStack gap="md">
          <!-- Gate B -->
          <PdPanel icon="Flag" title="Gate B · Decisão de avançar" padding="md">
            <CoreStack gap="sm">
              <template v-if="dossie.humanValidation">
                <CoreCallout tone="success" title="Validado">
                  Por {{ dossie.humanValidation.validatedBy }} em {{ formatDate(dossie.humanValidation.validatedAt) }}.
                </CoreCallout>
                <CoreText v-if="dossie.humanValidation.adjustmentsByHuman" variant="caption" tone="muted">
                  {{ dossie.humanValidation.adjustmentsByHuman }}
                </CoreText>
                <CoreButton variant="primary" icon-right="ArrowRight" block>Avançar para Requisitos</CoreButton>
              </template>
              <template v-else>
                <CoreCallout tone="info" title="Dossiê em rascunho">
                  Complete a imersão e valide com o time antes de avançar para Requisitos.
                </CoreCallout>
                <CoreButton variant="primary" icon-right="Check" block :disabled="dossie.state !== 'Drafting'">
                  Validar dossiê
                </CoreButton>
              </template>
            </CoreStack>
          </PdPanel>

          <!-- Cadeia de versões -->
          <PdPanel v-if="temCadeiaVersoes" icon="GitMerge" title="Cadeia de versões" padding="md">
            <CoreStack gap="sm">
              <CoreCallout v-if="dossie.supersededByDossierKey" tone="warning">
                Existe uma versão mais recente deste dossiê.
              </CoreCallout>
              <CoreCluster gap="xs">
                <CoreText variant="caption" tone="subtle" as="span">Versão atual</CoreText>
                <CoreBadge tone="neutral" size="xs">v{{ dossie.version }}</CoreBadge>
              </CoreCluster>
              <CoreStack v-if="dossie.supersedesDossierKey" gap="xs">
                <CoreText variant="overline" tone="subtle">Substitui</CoreText>
                <CoreText variant="mono" tone="muted" as="span">{{ dossie.code }} · v{{ dossie.version - 1 }}</CoreText>
              </CoreStack>
              <CoreStack v-if="dossie.revisionReasonDescription" gap="xs">
                <CoreText variant="overline" tone="subtle">Motivo da revisão</CoreText>
                <CoreText variant="caption" tone="muted" as="span">{{ dossie.revisionReasonDescription }}</CoreText>
              </CoreStack>
            </CoreStack>
          </PdPanel>

          <!-- Lacunas de contexto -->
          <PdPanel icon="CircleHelp" title="Lacunas de contexto" :count="dossie.contextGaps.length" padding="none">
            <CoreEmpty v-if="dossie.contextGaps.length === 0" icon="CircleCheck" title="Nenhuma lacuna registrada" />
            <CoreStack v-else gap="none">
              <PdListRow v-for="g in dossie.contextGaps" :key="g.code" flat density="compact">
                <template #start>
                  <CoreText variant="mono" tone="subtle" as="span">{{ g.code }}</CoreText>
                </template>
                <CoreText variant="caption" as="span">{{ g.description }}</CoreText>
              </PdListRow>
            </CoreStack>
          </PdPanel>

          <!-- Premissas frágeis -->
          <PdPanel icon="TriangleAlert" title="Premissas frágeis" :count="dossie.fragilePremises.length" padding="none">
            <CoreEmpty v-if="dossie.fragilePremises.length === 0" icon="CircleCheck" title="Nenhuma premissa frágil" />
            <CoreStack v-else gap="none">
              <PdListRow v-for="p in dossie.fragilePremises" :key="p.code" flat>
                <CoreStack gap="xs">
                  <CoreCluster gap="xs">
                    <CoreText variant="mono" tone="subtle" as="span">{{ p.code }}</CoreText>
                    <CoreBadge :tone="CONFIDENCE_TONE[p.confidence] ?? 'neutral'" size="xs">
                      {{ CONFIDENCE_LABEL[p.confidence] ?? p.confidence }}
                    </CoreBadge>
                    <CoreBadge v-if="p.heardFromUser" tone="info" size="xs">Ouvido do usuário</CoreBadge>
                  </CoreCluster>
                  <CoreText variant="caption" weight="medium" as="span">{{ p.statement }}</CoreText>
                  <CoreText variant="caption" tone="subtle" as="span">{{ p.origin }}</CoreText>
                </CoreStack>
              </PdListRow>
            </CoreStack>
          </PdPanel>
        </CoreStack>
      </CoreGrid>
    </CoreSection>
  </CoreContainer>
</template>
