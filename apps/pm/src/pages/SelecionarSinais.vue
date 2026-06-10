<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CoreSegmented,
  CoreText,
  CoreBadge,
  CoreScrollArea,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import PdPanel from '@/components/PdPanel.vue'
import PdPipelineStrip, { type PipelineStage } from '@/components/PdPipelineStrip.vue'
import PdSinalRow from '@/components/PdSinalRow.vue'
import PdSelecaoBarra from '@/components/PdSelecaoBarra.vue'
import PdDetalhesSinal from '@/components/PdDetalhesSinal.vue'
import { useSinaisPmStore } from '@/stores/sinaisPm'
import type { SinalSource, SinalState } from '@/types/domain'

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
        <PdPipelineStrip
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
        <PdPanel icon="Filter" title="Sinais" :count="sinaisFiltrados.length" padding="none">
          <template #actions>
            <CoreText v-if="sinaisSelecionados.length > 0" variant="caption" tone="brand" weight="medium">
              {{ sinaisSelecionados.length }} selecionado{{ sinaisSelecionados.length !== 1 ? 's' : '' }}
            </CoreText>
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
        </PdPanel>
      </CoreStack>
    </CoreSection>
  </CoreContainer>

  <PdSelecaoBarra :sinais="sinaisSelecionados" @limpar="limpar" />

  <PdDetalhesSinal :sinal="sinalParaDetalhe" :visible="detalheAberto" @fechar="fecharDetalhe" />
</template>
