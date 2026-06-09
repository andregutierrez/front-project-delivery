<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CoreCard,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreIcon,
  CoreDivider,
  CoreScrollArea,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import PdSinalRow from '@/components/PdSinalRow.vue'
import PdSelecaoBarra from '@/components/PdSelecaoBarra.vue'
import PdDetalhesSinal from '@/components/PdDetalhesSinal.vue'
import { useSinaisPmStore } from '@/stores/sinaisPm'
import type { SinalSource } from '@/types/domain'

const sinaisStore = useSinaisPmStore()

const selecionadasKeys = ref(new Set<string>())
const ultimoClicadoKey = ref<string | null>(null)
const detalheAberto = ref(false)
const filtroSource = ref<'' | SinalSource>('')

const sourceOpcoes: Array<{ value: '' | SinalSource; label: string }> = [
  { value: '',             label: 'Todas' },
  { value: 'Monitored',   label: 'Monitorado' },
  { value: 'Spontaneous', label: 'Espontâneo' },
  { value: 'Combined',    label: 'Combinado' },
]

const sinaisFiltrados = computed(() =>
  filtroSource.value
    ? sinaisStore.todos.filter(s => s.source === filtroSource.value)
    : sinaisStore.todos,
)

const counts = computed(() => ({
  candidate: sinaisStore.todos.filter(s => s.state === 'Candidate').length,
  triaged:   sinaisStore.todos.filter(s => s.state === 'Triaged').length,
  promoted:  sinaisStore.todos.filter(s => s.state === 'Promoted').length,
  discarded: sinaisStore.todos.filter(s => s.state === 'Discarded').length,
}))

const sinaisSelecionados = computed(
  () => sinaisStore.todos.filter(s => selecionadasKeys.value.has(s.key))
)

const sinalParaDetalhe = computed(
  () => ultimoClicadoKey.value
    ? sinaisStore.todos.find(s => s.key === ultimoClicadoKey.value) ?? null
    : null,
)

function selecionar(key: string) {
  const novo = new Set(selecionadasKeys.value)
  if (novo.has(key)) {
    novo.delete(key)
  } else {
    novo.add(key)
  }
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

        <CoreCluster gap="sm" wrap>
          <CoreCard padding="sm">
            <CoreStack gap="none">
              <CoreText variant="h4" tone="info">{{ counts.triaged }}</CoreText>
              <CoreText variant="caption" tone="muted">Triados</CoreText>
            </CoreStack>
          </CoreCard>
          <CoreCard padding="sm">
            <CoreStack gap="none">
              <CoreText variant="h4" tone="muted">{{ counts.candidate }}</CoreText>
              <CoreText variant="caption" tone="muted">Candidatos</CoreText>
            </CoreStack>
          </CoreCard>
          <CoreCard padding="sm">
            <CoreStack gap="none">
              <CoreText variant="h4" tone="success">{{ counts.promoted }}</CoreText>
              <CoreText variant="caption" tone="muted">Promovidos</CoreText>
            </CoreStack>
          </CoreCard>
          <CoreCard padding="sm">
            <CoreStack gap="none">
              <CoreText variant="h4" tone="subtle">{{ counts.discarded }}</CoreText>
              <CoreText variant="caption" tone="muted">Descartados</CoreText>
            </CoreStack>
          </CoreCard>
        </CoreCluster>

        <CoreCluster gap="xs" align="center" wrap>
          <CoreText variant="caption" tone="subtle">Origem:</CoreText>
          <CoreButton
            v-for="op in sourceOpcoes"
            :key="op.value"
            :variant="filtroSource === op.value ? 'primary' : 'secondary'"
            @click="filtroSource = op.value"
          >
            {{ op.label }}
          </CoreButton>
        </CoreCluster>

        <CoreCard padding="none">
          <CoreStack gap="none">
            <CoreCluster
              align="center"
              gap="sm"
              :style="{ padding: '8px 14px', background: 'var(--core-paper-2)' }"
            >
              <CoreIcon name="Filter" :size="14" />
              <CoreText variant="caption" weight="medium">
                {{ sinaisFiltrados.length }} sinal{{ sinaisFiltrados.length !== 1 ? 'is' : '' }}
              </CoreText>
              <CoreText
                v-if="sinaisSelecionados.length > 0"
                variant="caption"
                tone="brand"
                weight="medium"
              >
                · {{ sinaisSelecionados.length }} selecionado{{ sinaisSelecionados.length !== 1 ? 's' : '' }}
              </CoreText>
            </CoreCluster>

            <CoreDivider />

            <CoreEmpty
              v-if="sinaisStore.loading"
              title="Carregando sinais…"
              description="Aguarde enquanto buscamos os dados."
              icon="Loader"
            />

            <CoreEmpty
              v-else-if="sinaisStore.error"
              :title="sinaisStore.error"
              description="Verifique a conexão com o servidor e tente novamente."
              icon="AlertCircle"
            />

            <CoreEmpty
              v-else-if="sinaisFiltrados.length === 0"
              title="Nenhum sinal encontrado"
              description="Tente remover os filtros aplicados."
              icon="SearchX"
            />

            <CoreScrollArea v-else max-height="60vh" padding="none">
              <CoreStack gap="none">
                <PdSinalRow
                  v-for="(sinal, i) in sinaisFiltrados"
                  :key="sinal.key"
                  :sinal="sinal"
                  :selecionado="selecionadasKeys.has(sinal.key)"
                  :is-last="i === sinaisFiltrados.length - 1"
                  @toggle="selecionar(sinal.key)"
                  @abrir="abrirDetalhe(sinal.key)"
                />
              </CoreStack>
            </CoreScrollArea>
          </CoreStack>
        </CoreCard>

      </CoreStack>
    </CoreSection>
  </CoreContainer>

  <PdSelecaoBarra
    :sinais="sinaisSelecionados"
    @limpar="limpar"
  />

  <PdDetalhesSinal
    :sinal="sinalParaDetalhe"
    :visible="detalheAberto"
    @fechar="fecharDetalhe"
  />
</template>
