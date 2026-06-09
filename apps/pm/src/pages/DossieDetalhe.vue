<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreBadge,
  CoreButton,
  CoreEmpty,
  CoreIcon,
} from '@andregutierrez/core-ui'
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

onMounted(async () => {
  const key = route.params.key as string
  const result = await dossiesStore.buscar(key)
  if (!result) notFound.value = true
  else {
    dossie.value = result
    entrevistas.value = await entrevistasStore.buscarPorDossie(result.key)
  }
  loading.value = false
})

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

const CONFIDENCE_TONE: Record<string, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  Low: 'warning', Medium: 'info', High: 'success',
}

const CONFIDENCE_LABEL: Record<string, string> = {
  Low: 'Baixa', Medium: 'Média', High: 'Alta',
}

const INVOLVEMENT_LABEL: Record<string, string> = {
  FeelsThePain:     'Sente a dor',
  Decides:          'Decide',
  Operates:         'Opera',
  AffectedOnTheSide:'Afetado indiretamente',
}

// ── Formulário de stakeholder ────────────────────────────────────────────────

const formStakeholderAberto = ref(false)
const novoAtor        = ref('')
const novoEnvolvimento = ref('')
const temEvidencia    = ref(false)
const novaEvidencia   = ref('')
const salvandoStakeholder = ref(false)
const erroStakeholder = ref<string | null>(null)
const removendoStakeholderKey = ref<string | null>(null)

const inputStyle = {
  width: '100%',
  padding: '7px 10px',
  fontSize: '12px',
  border: '0.5px solid #e0ddd5',
  borderRadius: '6px',
  background: '#fff',
  color: '#1a1916',
  fontFamily: 'inherit',
  outline: 'none',
}

function fecharFormStakeholder() {
  formStakeholderAberto.value = false
  novoAtor.value = ''
  novoEnvolvimento.value = ''
  temEvidencia.value = false
  novaEvidencia.value = ''
  erroStakeholder.value = null
  salvandoStakeholder.value = false
}

async function salvarStakeholder() {
  if (!dossie.value) return
  salvandoStakeholder.value = true
  erroStakeholder.value = null

  try {
    const ok = await dossiesStore.adicionarStakeholder(
      dossie.value.key,
      novoAtor.value.trim(),
      novoEnvolvimento.value,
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

const formularioValido = () =>
  novoAtor.value.trim().length > 0 &&
  novoEnvolvimento.value.length > 0 &&
  (!temEvidencia.value || novaEvidencia.value.trim().length > 0)

async function removerStakeholder(stakeholderKey: string) {
  if (!dossie.value) return
  removendoStakeholderKey.value = stakeholderKey
  const ok = await dossiesStore.removerStakeholder(dossie.value.key, stakeholderKey)
  if (ok) {
    dossie.value.stakeholders = dossie.value.stakeholders.filter(s => s.key !== stakeholderKey)
  }
  removendoStakeholderKey.value = null
}

// ── Formulário de entrevista ─────────────────────────────────────────────────

const formEntrevistaAberto = ref(false)
const novoEntrevistadoPerfil = ref('')
const novoEntrevistaCanal   = ref('')
const novoEntrevistaData    = ref('')
const salvandoEntrevista    = ref(false)
const erroEntrevista        = ref<string | null>(null)

function fecharFormEntrevista() {
  formEntrevistaAberto.value = false
  novoEntrevistadoPerfil.value = ''
  novoEntrevistaCanal.value = ''
  novoEntrevistaData.value = ''
  erroEntrevista.value = null
  salvandoEntrevista.value = false
}

const formularioEntrevistaValido = () =>
  novoEntrevistadoPerfil.value.trim().length > 0 &&
  novoEntrevistaData.value.length > 0

async function salvarEntrevista() {
  if (!dossie.value) return
  salvandoEntrevista.value = true
  erroEntrevista.value = null
  try {
    const result = await entrevistasStore.registrar({
      dossierKey:   dossie.value.key,
      dossierCode:  dossie.value.code,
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

const ENTREVISTA_STATE_LABEL: Record<string, string> = {
  Captured: 'Transcrição aberta',
  Coded:    'Codificada',
}
const ENTREVISTA_STATE_TONE: Record<string, 'neutral' | 'info' | 'success'> = {
  Captured: 'info',
  Coded:    'success',
}
</script>

<template>
  <CorePageHeader
    eyebrow="F01 · Descoberta · Imersão"
    :title="dossie?.title ?? '…'"
    :description="dossie ? `${dossie.code} · v${dossie.version} · Sinal ${dossie.promotedSignal.signalCode}` : ''"
  >
    <template #actions>
      <CoreBadge v-if="dossie" :tone="dossie.state === 'Validated' ? 'success' : 'neutral'" size="sm">
        {{ dossie.state === 'Validated' ? 'Validado' : 'Rascunho' }}
      </CoreBadge>
      <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/dossies')">
        Voltar
      </CoreButton>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">

      <CoreEmpty v-if="loading" title="Carregando dossiê…" icon="Loader" description="" />
      <CoreEmpty
        v-else-if="notFound"
        title="Dossiê não encontrado"
        icon="AlertCircle"
        description="O dossiê pode ter sido removido ou a URL está incorreta."
      />

      <template v-else-if="dossie">

        <!-- grid 2 colunas -->
        <div :style="{ display:'grid', gridTemplateColumns:'1fr 272px', gap:'12px', alignItems:'start' }">

          <!-- ── COLUNA ESQUERDA ────────────────────────────────────────── -->
          <div :style="{ display:'flex', flexDirection:'column', gap:'12px' }">

            <!-- Problema articulado (card com borda dourada PM) -->
            <div :style="{
              background:'#fff',
              border:'0.5px solid #c9a040',
              borderRadius:'12px',
              padding:'16px 20px',
            }">
              <div :style="{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px' }">
                <CoreIcon name="Target" :size="13" :style="{ color:'#185fa5' }" />
                <span :style="{ fontSize:'11px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#185fa5' }">
                  Problema articulado
                </span>
                <span :style="{ fontSize:'10px', fontFamily:'monospace', fontWeight:'600', color:'#888780', marginLeft:'2px' }">
                  {{ dossie.promotedSignal.signalCode }}
                </span>
              </div>
              <p :style="{ fontSize:'12px', color:'#1a1916', lineHeight:'1.7' }">
                {{ dossie.promotedSignal.pain }}
              </p>
              <div :style="{ marginTop:'10px', paddingTop:'10px', borderTop:'0.5px solid #e0ddd5' }">
                <div :style="{ fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#888780', marginBottom:'4px' }">
                  Pedido literal
                </div>
                <p :style="{ fontSize:'12px', color:'#1a1916', lineHeight:'1.6' }">
                  {{ dossie.promotedSignal.literalRequest }}
                </p>
              </div>
            </div>

            <!-- Stakeholders (panel) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', overflow:'hidden' }">
              <!-- ph -->
              <div :style="{
                padding:'9px 14px',
                borderBottom:'0.5px solid #e0ddd5',
                fontSize:'11px', fontWeight:'500', color:'#5f5e5a',
                background:'#f7f6f3',
                display:'flex', alignItems:'center', gap:'7px',
              }">
                <CoreIcon name="Users" :size="13" />
                Stakeholders
                <span :style="{ fontSize:'10px', fontWeight:'600', color:'#888780', background:'#ede9e0', padding:'1px 6px', borderRadius:'99px' }">
                  {{ dossie.stakeholders.length }}
                </span>
                <div :style="{ marginLeft:'auto' }" v-if="dossie.state === 'Drafting' && !formStakeholderAberto">
                  <CoreButton variant="secondary" icon-left="UserPlus" @click="formStakeholderAberto = true">
                    Adicionar
                  </CoreButton>
                </div>
              </div>
              <!-- pb -->
              <div :style="{ padding:'14px' }">
                <CoreEmpty
                  v-if="dossie.stakeholders.length === 0 && !formStakeholderAberto"
                  title="Nenhum stakeholder mapeado"
                  description="Adicione quem sente a dor, decide ou opera no contexto deste tema."
                  icon="UserX"
                />

                <!-- lista de stakeholders -->
                <div v-if="dossie.stakeholders.length > 0" :style="{ marginBottom: formStakeholderAberto ? '14px' : '0' }">
                  <div
                    v-for="(s, i) in dossie.stakeholders"
                    :key="s.key"
                    :style="{
                      display:'flex', alignItems:'flex-start', gap:'10px', padding:'10px 0',
                      borderBottom: i < dossie.stakeholders.length - 1 ? '0.5px solid #e0ddd5' : 'none',
                      fontSize:'12px',
                    }"
                  >
                    <div :style="{ flex:1 }">
                      <div :style="{ display:'flex', alignItems:'center', gap:'6px', flexWrap:'wrap', marginBottom:'3px' }">
                        <span :style="{ fontWeight:'500', color:'#1a1916' }">{{ s.actorDescription }}</span>
                        <CoreBadge :tone="s.evidenceStatus === 'EvidenceCited' ? 'success' : 'warning'" size="xs">
                          {{ s.evidenceStatus === 'EvidenceCited' ? 'Confirmado' : 'A confirmar' }}
                        </CoreBadge>
                      </div>
                      <div :style="{ fontSize:'11px', color:'#5f5e5a' }">
                        {{ INVOLVEMENT_LABEL[s.involvement] ?? s.involvement }}
                      </div>
                      <div v-if="s.evidenceDescription" :style="{ fontSize:'11px', color:'#888780', marginTop:'3px', fontStyle:'italic' }">
                        "{{ s.evidenceDescription }}"
                      </div>
                    </div>
                    <button
                      v-if="dossie.state === 'Drafting'"
                      type="button"
                      :disabled="removendoStakeholderKey === s.key"
                      :style="{
                        background:'none', border:'none',
                        cursor: removendoStakeholderKey === s.key ? 'wait' : 'pointer',
                        padding:'3px', borderRadius:'4px',
                        color:'#a32d2d',
                        opacity: removendoStakeholderKey === s.key ? 0.25 : 0.45,
                        display:'flex', alignItems:'center', flexShrink:0,
                      }"
                      @click="removerStakeholder(s.key)"
                    >
                      <CoreIcon name="Trash2" :size="13" />
                    </button>
                  </div>
                </div>

                <!-- formulário inline -->
                <div
                  v-if="formStakeholderAberto"
                  :style="{ borderTop: dossie.stakeholders.length > 0 ? '0.5px solid #e0ddd5' : 'none', paddingTop: dossie.stakeholders.length > 0 ? '14px' : '0' }"
                >
                  <div :style="{ fontSize:'11px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'12px' }">
                    Novo stakeholder
                  </div>

                  <div :style="{ marginBottom:'10px' }">
                    <label :style="{ display:'block', fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'4px' }">
                      Ator / Papel *
                    </label>
                    <input
                      v-model="novoAtor"
                      placeholder="Descreva quem é essa pessoa ou perfil"
                      :style="inputStyle"
                    />
                  </div>

                  <div :style="{ marginBottom:'10px' }">
                    <label :style="{ display:'block', fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'4px' }">
                      Envolvimento *
                    </label>
                    <div :style="{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'5px' }">
                      <button
                        v-for="opt in [
                          { value:'FeelsThePain', label:'Sente a dor' },
                          { value:'Decides', label:'Decide' },
                          { value:'Operates', label:'Opera' },
                          { value:'AffectedOnTheSide', label:'Afetado indiretamente' },
                        ]"
                        :key="opt.value"
                        type="button"
                        :style="{
                          padding:'6px 10px', fontSize:'12px', fontFamily:'inherit',
                          borderRadius:'8px', cursor:'pointer', textAlign:'left', transition:'all .1s',
                          border: novoEnvolvimento === opt.value ? '1.5px solid #185fa5' : '0.5px solid #e0ddd5',
                          background: novoEnvolvimento === opt.value ? '#e6f1fb' : '#fff',
                          color: novoEnvolvimento === opt.value ? '#185fa5' : '#1a1916',
                          fontWeight: novoEnvolvimento === opt.value ? '500' : '400',
                        }"
                        @click="novoEnvolvimento = opt.value"
                      >
                        {{ opt.label }}
                      </button>
                    </div>
                  </div>

                  <div :style="{ marginBottom:'10px', display:'flex', alignItems:'center', gap:'7px' }">
                    <input id="chk-evidencia" v-model="temEvidencia" type="checkbox" />
                    <label for="chk-evidencia" :style="{ fontSize:'12px', color:'#5f5e5a', cursor:'pointer' }">
                      Tenho evidência (citação ou trecho)
                    </label>
                  </div>

                  <div v-if="temEvidencia" :style="{ marginBottom:'10px' }">
                    <label :style="{ display:'block', fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'4px' }">
                      Evidência *
                    </label>
                    <textarea
                      v-model="novaEvidencia"
                      placeholder="Citação ou trecho que confirma este stakeholder"
                      rows="3"
                      :style="{ ...inputStyle, resize:'vertical', lineHeight:'1.5' }"
                    />
                  </div>

                  <div v-if="erroStakeholder" :style="{ fontSize:'11px', color:'#a32d2d', marginBottom:'8px' }">
                    {{ erroStakeholder }}
                  </div>

                  <div :style="{ display:'flex', justifyContent:'flex-end', gap:'6px' }">
                    <CoreButton variant="secondary" @click="fecharFormStakeholder">Cancelar</CoreButton>
                    <CoreButton
                      icon-left="UserPlus"
                      :disabled="salvandoStakeholder || !formularioValido()"
                      @click="salvarStakeholder"
                    >
                      {{ salvandoStakeholder ? 'Adicionando…' : 'Adicionar' }}
                    </CoreButton>
                  </div>
                </div>
              </div>
            </div>

            <!-- Entrevistas (panel) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', overflow:'hidden' }">
              <!-- ph -->
              <div :style="{
                padding:'9px 14px',
                borderBottom:'0.5px solid #e0ddd5',
                fontSize:'11px', fontWeight:'500', color:'#5f5e5a',
                background:'#f7f6f3',
                display:'flex', alignItems:'center', gap:'7px',
              }">
                <CoreIcon name="Mic" :size="13" />
                Entrevistas
                <span :style="{ fontSize:'10px', fontWeight:'600', color:'#888780', background:'#ede9e0', padding:'1px 6px', borderRadius:'99px' }">
                  {{ entrevistas.length }}
                </span>
                <div :style="{ marginLeft:'auto' }" v-if="dossie.state === 'Drafting' && !formEntrevistaAberto">
                  <CoreButton variant="secondary" icon-left="Plus" @click="formEntrevistaAberto = true">
                    Registrar
                  </CoreButton>
                </div>
              </div>
              <!-- pb -->
              <div :style="{ padding:'14px' }">
                <CoreEmpty
                  v-if="entrevistas.length === 0 && !formEntrevistaAberto"
                  title="Nenhuma entrevista registrada"
                  description="Registre as pessoas a serem entrevistadas para este tema."
                  icon="MicOff"
                />

                <!-- lista de entrevistas -->
                <div v-if="entrevistas.length > 0" :style="{ marginBottom: formEntrevistaAberto ? '14px' : '0' }">
                  <div
                    v-for="(e, i) in entrevistas"
                    :key="e.key"
                    :style="{
                      display:'flex', alignItems:'flex-start', gap:'10px', padding:'10px 0',
                      borderBottom: i < entrevistas.length - 1 ? '0.5px solid #e0ddd5' : 'none',
                      fontSize:'12px',
                    }"
                  >
                    <span :style="{ fontSize:'10px', fontFamily:'monospace', fontWeight:'600', color:'#888780', minWidth:'58px', paddingTop:'2px', whiteSpace:'nowrap' }">
                      {{ e.code }}
                    </span>
                    <div :style="{ flex:1 }">
                      <div :style="{ display:'flex', alignItems:'center', gap:'6px', flexWrap:'wrap', marginBottom:'3px' }">
                        <span :style="{ fontWeight:'500', color:'#1a1916' }">{{ e.participantProfileDescription }}</span>
                        <CoreBadge :tone="ENTREVISTA_STATE_TONE[e.state] ?? 'neutral'" size="xs">
                          {{ ENTREVISTA_STATE_LABEL[e.state] ?? e.state }}
                        </CoreBadge>
                      </div>
                      <div :style="{ fontSize:'11px', color:'#5f5e5a' }">
                        {{ new Date(e.interviewDate).toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'numeric' }) }}
                        <template v-if="e.channel"> · {{ e.channel }}</template>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- formulário inline -->
                <div
                  v-if="formEntrevistaAberto"
                  :style="{ borderTop: entrevistas.length > 0 ? '0.5px solid #e0ddd5' : 'none', paddingTop: entrevistas.length > 0 ? '14px' : '0' }"
                >
                  <div :style="{ fontSize:'11px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'12px' }">
                    Nova entrevista
                  </div>

                  <div :style="{ marginBottom:'10px' }">
                    <label :style="{ display:'block', fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'4px' }">
                      Perfil do entrevistado *
                    </label>
                    <input
                      v-model="novoEntrevistadoPerfil"
                      placeholder="Ex.: PO de squad maduro, Líder de Operação"
                      :style="inputStyle"
                    />
                  </div>

                  <div :style="{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'10px' }">
                    <div>
                      <label :style="{ display:'block', fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'4px' }">
                        Data *
                      </label>
                      <input
                        v-model="novoEntrevistaData"
                        type="date"
                        :style="inputStyle"
                      />
                    </div>
                    <div>
                      <label :style="{ display:'block', fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#5f5e5a', marginBottom:'4px' }">
                        Canal
                      </label>
                      <input
                        v-model="novoEntrevistaCanal"
                        placeholder="Ex.: Zoom, Presencial"
                        :style="inputStyle"
                      />
                    </div>
                  </div>

                  <div v-if="erroEntrevista" :style="{ fontSize:'11px', color:'#a32d2d', marginBottom:'8px' }">
                    {{ erroEntrevista }}
                  </div>

                  <div :style="{ display:'flex', justifyContent:'flex-end', gap:'6px' }">
                    <CoreButton variant="secondary" @click="fecharFormEntrevista">Cancelar</CoreButton>
                    <CoreButton
                      icon-left="Mic"
                      :disabled="salvandoEntrevista || !formularioEntrevistaValido()"
                      @click="salvarEntrevista"
                    >
                      {{ salvandoEntrevista ? 'Registrando…' : 'Registrar' }}
                    </CoreButton>
                  </div>
                </div>
              </div>
            </div>

            <!-- Material-fonte (panel) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', overflow:'hidden' }">
              <div :style="{ padding:'9px 14px', borderBottom:'0.5px solid #e0ddd5', fontSize:'11px', fontWeight:'500', color:'#5f5e5a', background:'#f7f6f3', display:'flex', alignItems:'center', gap:'7px' }">
                <CoreIcon name="BookOpen" :size="13" />
                Material-fonte
                <span :style="{ fontSize:'10px', fontWeight:'600', color:'#888780', background:'#ede9e0', padding:'1px 6px', borderRadius:'99px' }">
                  {{ dossie.sourceMaterials.length }}
                </span>
              </div>
              <div :style="{ padding:'14px' }">
                <CoreEmpty
                  v-if="dossie.sourceMaterials.length === 0"
                  title="Nenhum material coletado"
                  description="Use a skill coletar-contexto-de-fontes para adicionar."
                  icon="FileSearch"
                />
                <div v-else>
                  <div
                    v-for="(m, i) in dossie.sourceMaterials"
                    :key="i"
                    :style="{
                      display:'flex', alignItems:'flex-start', gap:'10px', padding:'10px 0',
                      borderBottom: i < dossie.sourceMaterials.length - 1 ? '0.5px solid #e0ddd5' : 'none',
                      fontSize:'12px',
                    }"
                  >
                    <span :style="{ fontSize:'10px', fontFamily:'monospace', fontWeight:'600', color:'#888780', minWidth:'58px', paddingTop:'2px', whiteSpace:'nowrap' }">
                      {{ m.origin }}
                    </span>
                    <div :style="{ flex:1 }">
                      <div :style="{ marginBottom:'3px' }">
                        <CoreBadge :tone="CONFIDENCE_TONE[m.confidence] ?? 'neutral'" size="xs">
                          {{ CONFIDENCE_LABEL[m.confidence] ?? m.confidence }}
                        </CoreBadge>
                      </div>
                      <div :style="{ fontSize:'12px', color:'#1a1916', lineHeight:'1.55' }">{{ m.content }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Jornada atual (panel) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', overflow:'hidden' }">
              <div :style="{ padding:'9px 14px', borderBottom:'0.5px solid #e0ddd5', fontSize:'11px', fontWeight:'500', color:'#5f5e5a', background:'#f7f6f3', display:'flex', alignItems:'center', gap:'7px' }">
                <CoreIcon name="GitBranch" :size="13" />
                Jornada atual (as-is)
                <span :style="{ fontSize:'10px', fontWeight:'600', color:'#888780', background:'#ede9e0', padding:'1px 6px', borderRadius:'99px' }">
                  {{ dossie.journeySteps.length }} etapas
                </span>
              </div>
              <div :style="{ padding:'14px' }">
                <CoreEmpty
                  v-if="dossie.journeySteps.length === 0"
                  title="Jornada não mapeada"
                  description="Use a skill mapear-jornada-atual para adicionar etapas."
                  icon="Map"
                />
                <div v-else>
                  <div
                    v-for="(step, i) in dossie.journeySteps"
                    :key="step.order"
                    :style="{
                      display:'flex', alignItems:'flex-start', gap:'10px', padding:'10px 0',
                      borderBottom: i < dossie.journeySteps.length - 1 ? '0.5px solid #e0ddd5' : 'none',
                      fontSize:'12px',
                    }"
                  >
                    <span :style="{ fontSize:'10px', fontFamily:'monospace', fontWeight:'600', color:'#888780', minWidth:'24px', paddingTop:'2px' }">
                      {{ step.order }}
                    </span>
                    <div :style="{ flex:1 }">
                      <div :style="{ fontWeight:'500', marginBottom:'3px', color:'#1a1916' }">{{ step.description }}</div>
                      <div :style="{ fontSize:'11px', color:'#5f5e5a' }">{{ step.actor }} · {{ step.tool }}</div>
                      <div v-if="step.friction" :style="{ fontSize:'11px', color:'#633806', marginTop:'2px' }">⚠ {{ step.friction }}</div>
                    </div>
                  </div>

                  <div v-if="dossie.journeyVariations.length > 0" :style="{ marginTop:'12px', paddingTop:'10px', borderTop:'0.5px solid #e0ddd5' }">
                    <div :style="{ fontSize:'10px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.04em', color:'#888780', marginBottom:'6px' }">
                      Variações observadas
                    </div>
                    <div
                      v-for="(v, idx) in dossie.journeyVariations"
                      :key="idx"
                      :style="{ fontSize:'11px', color:'#5f5e5a', lineHeight:'1.5', marginBottom:'2px' }"
                    >
                      • {{ v.description }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- ── COLUNA DIREITA (sidebar) ──────────────────────────────── -->
          <div :style="{ display:'flex', flexDirection:'column', gap:'10px' }">

            <!-- Lacunas de contexto (panel) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', overflow:'hidden' }">
              <div :style="{ padding:'9px 14px', borderBottom:'0.5px solid #e0ddd5', fontSize:'11px', fontWeight:'500', color:'#5f5e5a', background:'#f7f6f3', display:'flex', alignItems:'center', gap:'7px' }">
                <CoreIcon name="HelpCircle" :size="13" />
                Lacunas de contexto
                <span :style="{ fontSize:'10px', fontWeight:'600', color:'#888780', background:'#ede9e0', padding:'1px 6px', borderRadius:'99px' }">
                  {{ dossie.contextGaps.length }}
                </span>
              </div>
              <div :style="{ padding:'14px' }">
                <CoreEmpty v-if="dossie.contextGaps.length === 0" title="Nenhuma lacuna registrada" description="" icon="CheckCircle" />
                <div v-else>
                  <div
                    v-for="(g, i) in dossie.contextGaps"
                    :key="g.code"
                    :style="{
                      display:'flex', alignItems:'flex-start', gap:'10px', padding:'8px 0',
                      borderBottom: i < dossie.contextGaps.length - 1 ? '0.5px solid #e0ddd5' : 'none',
                      fontSize:'12px',
                    }"
                  >
                    <span :style="{ fontSize:'10px', fontFamily:'monospace', fontWeight:'600', color:'#888780', minWidth:'30px', paddingTop:'2px' }">
                      {{ g.code }}
                    </span>
                    <div :style="{ flex:1, fontSize:'12px', color:'#1a1916', lineHeight:'1.5' }">{{ g.description }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Premissas frágeis (panel) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', overflow:'hidden' }">
              <div :style="{ padding:'9px 14px', borderBottom:'0.5px solid #e0ddd5', fontSize:'11px', fontWeight:'500', color:'#5f5e5a', background:'#f7f6f3', display:'flex', alignItems:'center', gap:'7px' }">
                <CoreIcon name="AlertTriangle" :size="13" />
                Premissas frágeis
                <span :style="{ fontSize:'10px', fontWeight:'600', color:'#888780', background:'#ede9e0', padding:'1px 6px', borderRadius:'99px' }">
                  {{ dossie.fragilePremises.length }}
                </span>
              </div>
              <div :style="{ padding:'14px' }">
                <CoreEmpty v-if="dossie.fragilePremises.length === 0" title="Nenhuma premissa frágil" description="" icon="CheckCircle" />
                <div v-else>
                  <div
                    v-for="(p, i) in dossie.fragilePremises"
                    :key="p.code"
                    :style="{
                      padding:'8px 0',
                      borderBottom: i < dossie.fragilePremises.length - 1 ? '0.5px solid #e0ddd5' : 'none',
                      fontSize:'12px',
                    }"
                  >
                    <div :style="{ display:'flex', alignItems:'center', gap:'5px', marginBottom:'4px', flexWrap:'wrap' }">
                      <span :style="{ fontSize:'10px', fontFamily:'monospace', fontWeight:'600', color:'#888780' }">{{ p.code }}</span>
                      <CoreBadge :tone="CONFIDENCE_TONE[p.confidence] ?? 'neutral'" size="xs">
                        {{ CONFIDENCE_LABEL[p.confidence] ?? p.confidence }}
                      </CoreBadge>
                      <CoreBadge v-if="p.heardFromUser" tone="info" size="xs">Ouvido do usuário</CoreBadge>
                    </div>
                    <div :style="{ fontWeight:'500', color:'#1a1916', marginBottom:'2px' }">{{ p.statement }}</div>
                    <div :style="{ fontSize:'11px', color:'#5f5e5a' }">{{ p.origin }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Gate B · Decisão de avançar (card) -->
            <div :style="{ background:'#fff', border:'0.5px solid #e0ddd5', borderRadius:'12px', padding:'16px 20px' }">
              <div :style="{ fontSize:'12px', fontWeight:'500', color:'#1a1916', display:'flex', alignItems:'center', gap:'8px', marginBottom:'10px' }">
                <CoreIcon name="Flag" :size="13" />
                Gate B · Decisão de avançar
              </div>
              <template v-if="dossie.humanValidation">
                <div :style="{ fontSize:'11px', color:'#5f5e5a', marginBottom:'6px' }">
                  Validado por <strong>{{ dossie.humanValidation.validatedBy }}</strong> em {{ formatDate(dossie.humanValidation.validatedAt) }}
                </div>
                <div v-if="dossie.humanValidation.adjustmentsByHuman" :style="{ fontSize:'12px', color:'#1a1916', lineHeight:'1.6' }">
                  {{ dossie.humanValidation.adjustmentsByHuman }}
                </div>
              </template>
              <template v-else>
                <div :style="{ fontSize:'11px', color:'#5f5e5a', lineHeight:'1.6' }">
                  Dossiê em rascunho. Complete a imersão e valide com o time antes de avançar para Requisitos.
                </div>
              </template>
            </div>

            <!-- Metadados -->
            <div :style="{ fontSize:'10px', color:'#888780', lineHeight:'1.6' }">
              Aberto {{ formatDate(dossie.openedAt) }}<br>
              Atualizado {{ formatDate(dossie.updatedAt) }}
            </div>

          </div>

        </div>

      </template>

    </CoreSection>
  </CoreContainer>
</template>
