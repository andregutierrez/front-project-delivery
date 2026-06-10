<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CorePageHeader, CoreContainer, CoreSection, CoreGrid, CoreStack, CoreCluster,
  CorePanel, CoreText, CoreBadge, CoreButton, CoreEmpty, CoreCallout, CoreDivider,
  CoreListRow, CoreDataTable, CoreTimeline, CoreMetaPill, CoreSidebarItem,
} from '@andregutierrez/core-ui'
import type { Column, TimelineEvent } from '@andregutierrez/core-ui'
import PdColecaoIA, { type ColecaoProposta, type ColecaoField } from '@/components/PdColecaoIA.vue'
import { useColecaoIA } from '@/composables/useColecaoIA'
import { useDossiesStore } from '@/stores/dossies'
import { useEntrevistasStore } from '@/stores/entrevistas'
import type { DossieDetalhe } from '@/types/domain'

const route = useRoute()
const router = useRouter()
const dossiesStore = useDossiesStore()
const entrevistasStore = useEntrevistasStore()

const dossie = ref<DossieDetalhe | null>(null)
const loading = ref(true)
const notFound = ref(false)

const fmtShort = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const fmtLong = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const uid = () => (crypto?.randomUUID ? crypto.randomUUID() : String(Math.random()))

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'
const ENV_TONE: Record<string, Tone> = { 'Sente a dor': 'danger', Decide: 'info', Opera: 'neutral', 'Afetado indiretamente': 'neutral' }
const CONF_TONE: Record<string, Tone> = { Alta: 'success', Média: 'info', Baixa: 'warning' }
const ENV_ENUM: Record<string, string> = { 'Sente a dor': 'FeelsThePain', Decide: 'Decides', Opera: 'Operates', 'Afetado indiretamente': 'AffectedOnTheSide' }
const ENV_LABEL: Record<string, string> = { FeelsThePain: 'Sente a dor', Decides: 'Decide', Operates: 'Opera', AffectedOnTheSide: 'Afetado indiretamente' }

// ─────────────────────────── tipos confirmados ───────────────────────────
interface Stake { key: string; nome: string; env: string; via: 'human' | 'ai'; detalhe?: string }
interface Entr extends Record<string, unknown> { key: string; code: string; participante: string; estado: string; data: string; via: 'human' | 'ai' }
interface Step { key: string; desc: string; ator: string; atrito: boolean; via: 'human' | 'ai' }
interface Mat { key: string; origem: string; conteudo: string; conf: string; via: 'human' | 'ai' }
interface Prem { key: string; code: string; statement: string; conf: string; via: 'human' | 'ai' }
interface Lac { key: string; code: string; desc: string; via: 'human' | 'ai' }

// ─────────────────────────── controladores AI-first ───────────────────────
const stakeholders = useColecaoIA<Stake>({
  fromProposta: p => ({ key: p.id, nome: p.title, env: p.badge ?? 'Opera', via: 'ai', detalhe: p.sub }),
  fromForm: r => ({ key: uid(), nome: r['nome'] ?? '', env: r['env'] ?? '', via: 'human', detalhe: r['detalhe'] }),
  ask: t => ({ id: uid(), title: t, badge: /decid/i.test(t) ? 'Decide' : 'Opera', badgeTone: 'info', meta: 'do chat · confiança média' }),
  onAdd: (_i, r) => dossie.value && dossiesStore.adicionarStakeholder(dossie.value.key, r['nome'] ?? '', ENV_ENUM[r['env'] ?? ''] ?? 'Operates'),
  // TODO accept → comando AddStakeholderFromProposal
})
const stakeFields: ColecaoField[] = [
  { key: 'nome', label: 'Ator / Papel', placeholder: 'Quem é essa pessoa ou perfil', required: true },
  { key: 'env', label: 'Envolvimento', type: 'select', required: true, options: Object.keys(ENV_TONE).map(v => ({ value: v, label: v })) },
]

const entrevistas = useColecaoIA<Entr>({
  fromProposta: p => ({ key: p.id, code: '—', participante: p.title, estado: p.badge ?? 'Sugerida', data: '—', via: 'ai' }),
  fromForm: r => ({ key: uid(), code: '—', participante: r['participante'] ?? '', estado: 'Capturada', data: r['data'] || '—', via: 'human' }),
  ask: t => ({ id: uid(), title: t, badge: 'Sugerida', badgeTone: 'ai', meta: 'do chat' }),
  onAdd: (_i, r) => dossie.value && entrevistasStore.registrar({ dossierKey: dossie.value.key, dossierCode: dossie.value.code, dossierTitle: dossie.value.title, participantProfileDescription: r['participante'] ?? '', channel: r['canal'] || null, interviewDate: r['data'] ?? '' }),
})
const entrFields: ColecaoField[] = [
  { key: 'participante', label: 'Perfil do entrevistado', placeholder: 'Ex.: PO de squad maduro', required: true },
  { key: 'data', label: 'Data', placeholder: 'aaaa-mm-dd' },
  { key: 'canal', label: 'Canal', placeholder: 'Ex.: Zoom, Presencial' },
]
const entrCols: Column<Entr>[] = [
  { key: 'code', label: 'Código', mono: true, width: '88px' },
  { key: 'participante', label: 'Participante' },
  { key: 'estado', label: 'Estado', width: '120px' },
  { key: 'data', label: 'Data', width: '96px' },
  { key: 'via', label: 'Fonte', width: '80px' },
]

const jornada = useColecaoIA<Step>({
  fromProposta: p => ({ key: p.id, desc: p.title, ator: p.sub ?? '—', atrito: p.badge === 'Com atrito', via: 'ai' }),
  fromForm: r => ({ key: uid(), desc: r['desc'] ?? '', ator: r['ator'] || '—', atrito: r['atrito'] === 'Sim', via: 'human' }),
  ask: t => ({ id: uid(), title: t, badge: /atrito|falh/i.test(t) ? 'Com atrito' : 'Sem atrito', badgeTone: 'warning', sub: '—', meta: 'do chat' }),
})
const jornadaFields: ColecaoField[] = [
  { key: 'desc', label: 'Descrição da etapa', required: true },
  { key: 'ator', label: 'Ator · ferramenta' },
  { key: 'atrito', label: 'Tem atrito?', type: 'select', options: [{ value: 'Não', label: 'Não' }, { value: 'Sim', label: 'Sim' }] },
]
const jornadaEvents = computed<TimelineEvent[]>(() => jornada.confirmados.value.map(s => ({
  key: s.key, icon: s.atrito ? 'TriangleAlert' : 'Circle', tone: s.atrito ? 'warning' : 'neutral',
  title: s.desc, sub: s.ator, meta: s.via === 'ai' ? 'IA ✓' : '',
})))

const material = useColecaoIA<Mat>({
  fromProposta: p => ({ key: p.id, origem: p.title, conteudo: p.sub ?? '', conf: p.badge ?? 'Média', via: 'ai' }),
  fromForm: r => ({ key: uid(), origem: r['origem'] ?? '', conteudo: r['conteudo'] ?? '', conf: r['conf'] || 'Média', via: 'human' }),
  ask: t => ({ id: uid(), title: t, badge: 'Média', badgeTone: 'info', meta: 'do chat' }),
})
const matFields: ColecaoField[] = [
  { key: 'origem', label: 'Origem', required: true },
  { key: 'conteudo', label: 'Conteúdo', type: 'textarea' },
  { key: 'conf', label: 'Confiança', type: 'select', options: Object.keys(CONF_TONE).map(v => ({ value: v, label: v })) },
]

const premissas = useColecaoIA<Prem>({
  fromProposta: p => ({ key: p.id, code: 'PF-?', statement: p.title, conf: p.badge ?? 'Baixa', via: 'ai' }),
  fromForm: r => ({ key: uid(), code: 'PF-?', statement: r['statement'] ?? '', conf: r['conf'] || 'Baixa', via: 'human' }),
  ask: t => ({ id: uid(), title: t, badge: 'Baixa', badgeTone: 'warning', meta: 'do chat' }),
})
const premFields: ColecaoField[] = [
  { key: 'statement', label: 'Afirmação', type: 'textarea', required: true },
  { key: 'conf', label: 'Confiança', type: 'select', options: Object.keys(CONF_TONE).map(v => ({ value: v, label: v })) },
]

const lacunas = useColecaoIA<Lac>({
  fromProposta: p => ({ key: p.id, code: 'GAP-?', desc: p.title, via: 'ai' }),
  fromForm: r => ({ key: uid(), code: 'GAP-?', desc: r['desc'] ?? '', via: 'human' }),
  ask: t => ({ id: uid(), title: t, meta: 'do chat' }),
})
const lacFields: ColecaoField[] = [{ key: 'desc', label: 'Pergunta em aberto', type: 'textarea', required: true }]

// ─────────────────────────── índice (scrollspy leve) ───────────────────────
const NAV = [
  { id: 'problema', icon: 'Target', label: 'Problema' },
  { id: 'stakeholders', icon: 'Users', label: 'Stakeholders' },
  { id: 'entrevistas', icon: 'Mic', label: 'Entrevistas' },
  { id: 'jornada', icon: 'GitBranch', label: 'Jornada' },
  { id: 'material', icon: 'BookOpen', label: 'Material' },
]
const activeSec = ref('problema')
function goToSec(id: string) { activeSec.value = id; document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

const temCadeia = computed(() => !!(dossie.value && (dossie.value.supersedesDossierKey || dossie.value.supersededByDossierKey || dossie.value.revisionReasonDescription)))

onMounted(async () => {
  const result = await dossiesStore.buscar(route.params.key as string)
  if (!result) { notFound.value = true; loading.value = false; return }
  dossie.value = result
  const ents = await entrevistasStore.buscarPorDossie(result.key)
  loading.value = false

  // semeia as listas confirmadas a partir do dossiê
  stakeholders.confirmados.value = result.stakeholders.map(s => ({ key: s.key, nome: s.actorDescription, env: ENV_LABEL[s.involvement] ?? s.involvement, via: 'human', detalhe: s.evidenceDescription ?? undefined }))
  entrevistas.confirmados.value = ents.map(e => ({ key: e.key, code: e.code, participante: e.participantProfileDescription, estado: e.state === 'Coded' ? 'Codificada' : 'Capturada', data: fmtShort(e.interviewDate), via: 'human' }))
  jornada.confirmados.value = result.journeySteps.map(j => ({ key: String(j.order), desc: j.description, ator: `${j.actor} · ${j.tool}`, atrito: !!j.friction, via: 'human' }))
  material.confirmados.value = result.sourceMaterials.map((m, i) => ({ key: String(i), origem: m.origin, conteudo: m.content, conf: m.confidence, via: 'human' }))
  premissas.confirmados.value = result.fragilePremises.map(p => ({ key: p.code, code: p.code, statement: p.statement, conf: p.confidence, via: 'human' }))
  lacunas.confirmados.value = result.contextGaps.map(g => ({ key: g.code, code: g.code, desc: g.description, via: 'human' }))

  // Propostas de demonstração (substituir pela fila real dos agentes em background)
  stakeholders.pendentes.value = [{ id: uid(), title: 'Engenharia de Plataforma', badge: 'Opera', badgeTone: 'neutral', sub: 'Opera o serviço de exportação e a fila', meta: 'agente pesquisador · de INT-012 · confiança média' }]
  entrevistas.pendentes.value = [{ id: uid(), title: 'PO de squad maduro', badge: 'Sugerida', badgeTone: 'ai', sub: 'perfil para cobrir GAP-02', meta: 'agente · lacuna GAP-02' }]
  jornada.pendentes.value = [{ id: uid(), title: 'Aprova exceção manual por e-mail', badge: 'Com atrito', badgeTone: 'warning', sub: 'Gestor · e-mail', meta: 'agente · de INT-016' }]
  lacunas.pendentes.value = [{ id: uid(), title: 'Existe pico sazonal de exportações?', meta: 'agente · de QNT-004' }]

  await nextTick()
})
</script>

<template>
  <CorePageHeader eyebrow="F01 · Descoberta · Imersão" :title="dossie?.title ?? '…'">
    <template #actions>
      <CoreCluster gap="sm" align="center" :wrap="false">
        <CoreBadge v-if="dossie" :tone="dossie.state === 'Validated' ? 'success' : 'warning'" dot>{{ dossie.state === 'Validated' ? 'Validado' : 'Rascunho' }}</CoreBadge>
        <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/dossies')">Voltar</CoreButton>
      </CoreCluster>
    </template>
    <template #meta>
      <CoreCluster v-if="dossie" gap="sm" align="center">
        <CoreText variant="mono" tone="subtle" as="span">{{ dossie.code }}</CoreText>
        <CoreBadge tone="neutral" size="xs">v{{ dossie.version }}</CoreBadge>
        <CoreMetaPill label="Sinal" :value="dossie.promotedSignal.signalCode" />
        <CoreMetaPill label="Aberto" :value="fmtShort(dossie.openedAt)" />
      </CoreCluster>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreEmpty v-if="loading" icon="LoaderCircle" title="Carregando dossiê…" />
      <CoreEmpty v-else-if="notFound" icon="CircleAlert" title="Dossiê não encontrado" description="O dossiê pode ter sido removido ou a URL está incorreta." />

      <CoreGrid v-else-if="dossie" :columns="'184px minmax(0, 1fr) 324px'" gap="md" class="items-start">
        <!-- índice -->
        <CoreStack as="nav" gap="xs" class="sticky top-4 self-start">
          <CoreText variant="overline" tone="subtle" class="px-2 pb-1">Índice</CoreText>
          <CoreSidebarItem v-for="n in NAV" :key="n.id" :icon="n.icon" :label="n.label" :active="activeSec === n.id" @click="goToSec(n.id)" />
        </CoreStack>

        <!-- principal -->
        <CoreStack gap="md">
          <CorePanel id="sec-problema" icon="Target" title="Problema articulado" accent="brand" padding="md">
            <CoreStack gap="sm">
              <CoreText variant="body">{{ dossie.promotedSignal.pain }}</CoreText>
              <CoreDivider />
              <CoreStack gap="xs">
                <CoreText variant="overline" tone="subtle">Pedido literal</CoreText>
                <CoreText variant="body" tone="muted">“{{ dossie.promotedSignal.literalRequest }}”</CoreText>
              </CoreStack>
            </CoreStack>
          </CorePanel>

          <!-- Stakeholders -->
          <PdColecaoIA panel-id="sec-stakeholders" title="Stakeholders" icon="Users" :page-title="dossie?.title"
            :count="stakeholders.confirmados.value.length" :suggestions="stakeholders.pendentes.value" :fields="stakeFields"
            :messages="stakeholders.msgs.value" :sending="stakeholders.sending.value"
            @accept="stakeholders.aceitar" @dismiss="stakeholders.descartar" @accept-all="stakeholders.aceitarTodas" @add="stakeholders.adicionar" @ask="stakeholders.perguntar">
            <CoreEmpty v-if="!stakeholders.confirmados.value.length" icon="Users" title="Nenhum stakeholder mapeado" description="Adicione manualmente ou peça à IA." />
            <CoreStack v-else gap="none">
              <CoreListRow v-for="s in stakeholders.confirmados.value" :key="s.key" flat>
                <CoreStack gap="xs">
                  <CoreCluster gap="xs">
                    <CoreText variant="body" weight="medium" as="span">{{ s.nome }}</CoreText>
                    <CoreBadge :tone="ENV_TONE[s.env] ?? 'neutral'" size="xs">{{ s.env }}</CoreBadge>
                    <CoreBadge :tone="s.via === 'ai' ? 'ai' : 'neutral'" size="xs">{{ s.via === 'ai' ? 'IA ✓' : 'humano' }}</CoreBadge>
                  </CoreCluster>
                  <CoreText v-if="s.detalhe" variant="caption" tone="subtle" as="span">{{ s.detalhe }}</CoreText>
                </CoreStack>
                <template #actions>
                  <CoreButton variant="ghost" size="sm" icon-only="Trash2" aria-label="Remover" @click="stakeholders.remover(s)" />
                </template>
              </CoreListRow>
            </CoreStack>
          </PdColecaoIA>

          <!-- Entrevistas -->
          <PdColecaoIA panel-id="sec-entrevistas" title="Entrevistas" icon="Mic" :page-title="dossie?.title"
            :count="entrevistas.confirmados.value.length" :suggestions="entrevistas.pendentes.value" :fields="entrFields"
            :messages="entrevistas.msgs.value" :sending="entrevistas.sending.value"
            @accept="entrevistas.aceitar" @dismiss="entrevistas.descartar" @accept-all="entrevistas.aceitarTodas" @add="entrevistas.adicionar" @ask="entrevistas.perguntar">
            <CoreDataTable :rows="entrevistas.confirmados.value" :columns="entrCols" row-key="key" :bordered="false" :hoverable="false"
              empty-icon="MicOff" empty-title="Nenhuma entrevista registrada" empty-description="Registre ou peça à IA.">
              <template #cell-via="{ row }"><CoreBadge :tone="row.via === 'ai' ? 'ai' : 'neutral'" size="xs">{{ row.via === 'ai' ? 'IA ✓' : 'humano' }}</CoreBadge></template>
              <template #cell-estado="{ row }"><CoreBadge :tone="row.estado === 'Codificada' ? 'success' : 'info'" size="xs">{{ row.estado }}</CoreBadge></template>
            </CoreDataTable>
          </PdColecaoIA>

          <!-- Jornada -->
          <PdColecaoIA panel-id="sec-jornada" title="Jornada atual (as-is)" icon="GitBranch" :page-title="dossie?.title"
            :count="jornada.confirmados.value.length" :suggestions="jornada.pendentes.value" :fields="jornadaFields"
            :messages="jornada.msgs.value" :sending="jornada.sending.value"
            @accept="jornada.aceitar" @dismiss="jornada.descartar" @accept-all="jornada.aceitarTodas" @add="jornada.adicionar" @ask="jornada.perguntar">
            <CoreEmpty v-if="!jornada.confirmados.value.length" icon="GitBranch" title="Nenhuma etapa na jornada" description="Mapeie o as-is ou peça à IA." />
            <div v-else class="px-3 py-2">
              <CoreTimeline :events="jornadaEvents" aria-label="Jornada atual" />
            </div>
          </PdColecaoIA>

          <!-- Material -->
          <PdColecaoIA panel-id="sec-material" title="Material-fonte" icon="BookOpen" :page-title="dossie?.title"
            :count="material.confirmados.value.length" :suggestions="material.pendentes.value" :fields="matFields"
            :messages="material.msgs.value" :sending="material.sending.value"
            @accept="material.aceitar" @dismiss="material.descartar" @accept-all="material.aceitarTodas" @add="material.adicionar" @ask="material.perguntar">
            <CoreEmpty v-if="!material.confirmados.value.length" icon="BookOpen" title="Nenhum material-fonte" description="Adicione uma fonte ou peça à IA." />
            <CoreStack v-else gap="none">
              <CoreListRow v-for="m in material.confirmados.value" :key="m.key" flat>
                <CoreStack gap="xs">
                  <CoreText variant="body" weight="medium" as="span">{{ m.origem }}</CoreText>
                  <CoreText v-if="m.conteudo" variant="caption" tone="muted" as="span">{{ m.conteudo }}</CoreText>
                </CoreStack>
                <template #end><CoreBadge :tone="CONF_TONE[m.conf] ?? 'neutral'" size="xs">{{ m.conf }}</CoreBadge></template>
              </CoreListRow>
            </CoreStack>
          </PdColecaoIA>
        </CoreStack>

        <!-- rail -->
        <CoreStack gap="md">
          <CorePanel icon="Flag" title="Gate B · Decisão de avançar" padding="md">
            <CoreStack gap="sm">
              <template v-if="dossie.humanValidation">
                <CoreCallout tone="success" title="Validado">Por {{ dossie.humanValidation.validatedBy }} em {{ fmtLong(dossie.humanValidation.validatedAt) }}.</CoreCallout>
                <CoreButton variant="primary" icon-right="ArrowRight" block>Avançar para Requisitos</CoreButton>
              </template>
              <template v-else>
                <CoreCallout tone="info" title="Dossiê em rascunho">Curadoria das sugestões da IA e validação com o time antes de avançar.</CoreCallout>
                <CoreButton variant="primary" icon-right="Check" block>Validar dossiê</CoreButton>
              </template>
            </CoreStack>
          </CorePanel>

          <CorePanel v-if="temCadeia" icon="GitMerge" title="Cadeia de versões" padding="md">
            <CoreStack gap="sm">
              <CoreCallout v-if="dossie.supersededByDossierKey" tone="warning">Existe uma versão mais recente deste dossiê.</CoreCallout>
              <CoreCluster gap="xs"><CoreText variant="caption" tone="subtle" as="span">Versão atual</CoreText><CoreBadge tone="neutral" size="xs">v{{ dossie.version }}</CoreBadge></CoreCluster>
              <CoreStack v-if="dossie.revisionReasonDescription" gap="xs">
                <CoreText variant="overline" tone="subtle">Motivo da revisão</CoreText>
                <CoreText variant="caption" tone="muted" as="span">{{ dossie.revisionReasonDescription }}</CoreText>
              </CoreStack>
            </CoreStack>
          </CorePanel>

          <!-- Premissas -->
          <PdColecaoIA title="Premissas frágeis" icon="TriangleAlert" :page-title="dossie?.title"
            :count="premissas.confirmados.value.length" :suggestions="premissas.pendentes.value" :fields="premFields"
            :messages="premissas.msgs.value" :sending="premissas.sending.value"
            @accept="premissas.aceitar" @dismiss="premissas.descartar" @accept-all="premissas.aceitarTodas" @add="premissas.adicionar" @ask="premissas.perguntar">
            <CoreEmpty v-if="!premissas.confirmados.value.length" icon="TriangleAlert" title="Nenhuma premissa frágil" description="Registre uma premissa ou peça à IA." />
            <CoreStack v-else gap="none">
              <CoreListRow v-for="p in premissas.confirmados.value" :key="p.key" flat>
                <CoreStack gap="xs">
                  <CoreCluster gap="xs">
                    <CoreText variant="mono" tone="subtle" as="span">{{ p.code }}</CoreText>
                    <CoreBadge :tone="CONF_TONE[p.conf] ?? 'neutral'" size="xs">{{ p.conf }}</CoreBadge>
                  </CoreCluster>
                  <CoreText variant="caption" weight="medium" as="span">{{ p.statement }}</CoreText>
                </CoreStack>
              </CoreListRow>
            </CoreStack>
          </PdColecaoIA>

          <!-- Lacunas -->
          <PdColecaoIA title="Lacunas de contexto" icon="CircleHelp" :page-title="dossie?.title"
            :count="lacunas.confirmados.value.length" :suggestions="lacunas.pendentes.value" :fields="lacFields"
            :messages="lacunas.msgs.value" :sending="lacunas.sending.value"
            @accept="lacunas.aceitar" @dismiss="lacunas.descartar" @accept-all="lacunas.aceitarTodas" @add="lacunas.adicionar" @ask="lacunas.perguntar">
            <CoreEmpty v-if="!lacunas.confirmados.value.length" icon="CircleHelp" title="Nenhuma lacuna de contexto" description="Registre uma pergunta em aberto ou peça à IA." />
            <CoreStack v-else gap="none">
              <CoreListRow v-for="l in lacunas.confirmados.value" :key="l.key" flat density="compact">
                <template #start><CoreText variant="mono" tone="subtle" as="span">{{ l.code }}</CoreText></template>
                <CoreText variant="caption" as="span">{{ l.desc }}</CoreText>
              </CoreListRow>
            </CoreStack>
          </PdColecaoIA>
        </CoreStack>
      </CoreGrid>
    </CoreSection>
  </CoreContainer>
</template>
