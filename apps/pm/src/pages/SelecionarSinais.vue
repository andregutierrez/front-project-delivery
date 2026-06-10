<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CorePanel,
  CorePipelineStrip,
  CoreSegmented,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreIcon,
  CoreScrollArea,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import type { PipelineStage } from '@andregutierrez/core-ui'
import PdSinalRow from '@/components/PdSinalRow.vue'
import PdSelecaoBarra from '@/components/PdSelecaoBarra.vue'
import PdDetalhesSinal from '@/components/PdDetalhesSinal.vue'
import { useSinaisPmStore } from '@/stores/sinaisPm'
import type { SinalSource, SinalState } from '@/types/domain'

interface SugestaoIA {
  descricao: string
  codigosRelacionados?: string[]
}

const sugestoesIA = ref<SugestaoIA[]>([
  { descricao: 'possivel duplicata', codigosRelacionados: ['SIG-038', 'SIG-035'] },
  { descricao: 'novo sinal de tickets' },
])

const sugestoesIATexto = computed(() =>
  sugestoesIA.value
    .map(s => s.codigosRelacionados?.length
      ? `${s.descricao} ${s.codigosRelacionados.join('||')}`
      : s.descricao,
    )
    .join(' · '),
)

const sinaisStore = useSinaisPmStore()

const selecionadasKeys = ref(new Set<string>())
const ultimoClicadoKey = ref<string | null>(null)
const detalheAberto = ref(false)
const filtroSource = ref<'' | SinalSource>('')
const filtroState = ref<SinalState | null>(null)

const sourceOpcoes = [
  { value: '', label: 'Todas' },
  { value: 'Monitored', label: 'Monitorado' },
  { value: 'Spontaneous', label: 'Espontâneo' },
  { value: 'Combined', label: 'Combinado' },
]

const counts = computed(() => ({
  candidate: sinaisStore.todos.filter(s => s.state === 'Candidate').length,
  triaged: sinaisStore.todos.filter(s => s.state === 'Triaged').length,
  promoted: sinaisStore.todos.filter(s => s.state === 'Promoted').length,
  discarded: sinaisStore.todos.filter(s => s.state === 'Discarded').length,
}))

const pipelineStages = computed<PipelineStage[]>(() => [
  { key: 'Candidate', index: '01', label: 'Candidatos', count: counts.value.candidate },
  { key: 'Triaged', index: '02', label: 'Triados', count: counts.value.triaged },
  { key: 'Promoted', index: '03', label: 'Promovidos', count: counts.value.promoted, attention: counts.value.promoted > 0, attentionTone: 'success' },
  { key: 'Discarded', label: 'Descartados', count: counts.value.discarded, archived: true },
])

const sinaisFiltrados = computed(() =>
  sinaisStore.todos.filter(s =>
    (!filtroSource.value || s.source === filtroSource.value) &&
    (!filtroState.value || s.state === filtroState.value),
  ),
)

const sinaisSelecionados = computed(() => sinaisStore.todos.filter(s => selecionadasKeys.value.has(s.key)))
const sinalParaDetalhe = computed(() =>
  ultimoClicadoKey.value ? sinaisStore.todos.find(s => s.key === ultimoClicadoKey.value) ?? null : null,
)

function onStageSelect(key: string) {
  filtroState.value = filtroState.value === key ? null : (key as SinalState)
}
function selecionar(key: string) {
  const novo = new Set(selecionadasKeys.value)
  novo.has(key) ? novo.delete(key) : novo.add(key)
  selecionadasKeys.value = novo
}
function limpar() {
  selecionadasKeys.value = new Set()
  ultimoClicadoKey.value = null
  detalheAberto.value = false
}
function abrirDetalhe(key: string) {
  ultimoClicadoKey.value = key
  detalheAberto.value = true
}
function fecharDetalhe() {
  detalheAberto.value = false
}

onMounted(() => sinaisStore.carregar())
</script>

<template>
  <CorePageHeader
    eyebrow="F01 · Descoberta · Triagem"
    title="Feed de sinais"
    description="Sinais capturados de todas as origens. Selecione um sinal para criar um dossiê de contexto."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <!-- Funil de sinais (clique para filtrar por estado) -->
        <CorePipelineStrip
          :stages="pipelineStages"
          :active="filtroState"
          aria-label="Funil de sinais"
          @select="onStageSelect"
        />

        <!-- Filtro por origem -->
        <CoreCluster gap="xs" align="center" wrap>
          <CoreText variant="caption" tone="subtle">Origem</CoreText>
          <CoreSegmented v-model="filtroSource" :options="sourceOpcoes" aria-label="Filtrar por origem" />
        </CoreCluster>

        <!-- Lista -->
        <CorePanel icon="Radio" title="Sinais" :count="sinaisFiltrados.length" code="signal_get_v1" padding="none">
          <template #actions>
            <CoreButton variant="ai-subtle" size="sm" icon-left="Sparkles">Pedir à IA</CoreButton>
            <CoreButton size="sm" icon-left="Plus">Registrar sinal</CoreButton>
          </template>

          <CoreEmpty v-if="sinaisStore.loading" icon="LoaderCircle" title="Carregando sinais…" description="Aguarde enquanto buscamos os dados." />
          <CoreEmpty v-else-if="sinaisStore.error" icon="CircleAlert" :title="sinaisStore.error" description="Verifique a conexão com o servidor e tente novamente." />
          <CoreEmpty v-else-if="sinaisFiltrados.length === 0" icon="SearchX" title="Nenhum sinal encontrado" description="Tente remover os filtros aplicados." />

          <CoreScrollArea v-else max-height="60vh" padding="none">
            <CoreStack gap="none">
              <PdSinalRow
                v-for="sinal in sinaisFiltrados"
                :key="sinal.key"
                :sinal="sinal"
                :selecionado="selecionadasKeys.has(sinal.key)"
                @toggle="selecionar(sinal.key)"
                @abrir="abrirDetalhe(sinal.key)"
              />
            </CoreStack>
          </CoreScrollArea>

          <button v-if="sugestoesIA.length > 0" type="button" class="sugestoes-strip">
            <CoreIcon name="Sparkles" :size="13" />
            <span>
              <strong>{{ sugestoesIA.length }} sugestões da IA</strong> — {{ sugestoesIATexto }}
            </span>
            <span class="sugestoes-strip__arrow">Revisar →</span>
          </button>
        </CorePanel>
      </CoreStack>
    </CoreSection>
  </CoreContainer>

  <PdSelecaoBarra :sinais="sinaisSelecionados" @limpar="limpar" />

  <PdDetalhesSinal :sinal="sinalParaDetalhe" :visible="detalheAberto" @fechar="fecharDetalhe" />
</template>

<style scoped>
.sugestoes-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 14px;
  border: 0;
  border-top: 1px solid var(--core-line-2);
  border-left: 2px solid var(--core-ai-500);
  background: var(--core-ai-tint);
  color: var(--core-ai-700);
  font: inherit;
  font-size: var(--core-text-xs);
  cursor: pointer;
  text-align: left;
}
.sugestoes-strip:hover { background: var(--core-ai-50); }
.sugestoes-strip__arrow { margin-left: auto; font-weight: 600; }
</style>
