<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  CorePipelineStrip, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge,
  CoreButton, useToast, type PipelineStage,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdSinalDrawer from '@/components/PdSinalDrawer.vue'
import PdMesclaDialog from '@/components/PdMesclaDialog.vue'
import PdChevron from '@/components/PdChevron.vue'
import { useSinaisStore } from '@/store/sinais'
import { useRodadaStore } from '@/store/rodada'
import { useColecao } from '@/composables/useColecao'
import { estadoTone, origemTone } from '@/labels'
import type { SinalEstado } from '@/types'

const router = useRouter()
const toast = useToast()
const sinais = useSinaisStore()
const rodada = useRodadaStore()
const col = useColecao('sinais')

onMounted(async () => {
  await sinais.carregar()
  if (sinais.apiOnline === false) toast.info('API offline — exibindo dados do seed.')
})

const ESTAGIOS: { key: SinalEstado; label: string }[] = [
  { key: 'candidato', label: 'Candidatos' },
  { key: 'triado', label: 'Triados' },
  { key: 'promovido', label: 'Promovidos' },
  { key: 'parqueado', label: 'Parqueados' },
]
const stages = computed<PipelineStage[]>(() =>
  ESTAGIOS.map(e => ({ key: e.key, label: e.label, count: sinais.by(e.key).length })),
)

const drawerCode = ref<string | null>(null)
const drawerOpen = ref(false)
const mesclaCode = ref<string | null>(null)
const mesclaOpen = ref(false)

function abrirSinal(code: string) {
  drawerCode.value = code
  drawerOpen.value = true
}
function abrirMescla(code: string) {
  mesclaCode.value = code
  mesclaOpen.value = true
}
function confirmarMescla(code: string, alvoCode: string, motivo: string) {
  sinais.doMescla(code, alvoCode, motivo)
}
function iniciarRodada() {
  rodada.iniciar(sinais.candidatos)
  router.push('/triagem')
}
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="PM / PO · F01 Descoberta · Triagem"
      title="Radar de sinais"
      subtitle="Backlog único e permanente. Gate A em rodadas; Gate B promove a investigação. Nada muda de estado sem você."
    />

    <CorePipelineStrip :stages="stages" :active="sinais.filtro || null" @select="sinais.setFiltro" />

    <CoreCluster v-if="sinais.candidatos.length" gap="sm" justify="end">
      <CoreButton variant="primary" icon-left="Play" @click="iniciarRodada">
        Rodada de triagem ({{ sinais.candidatos.length }})
      </CoreButton>
    </CoreCluster>

    <PdColecaoIA
      title="Sinais" icon="Signal" code="signal_get_v1" :count="sinais.visiveis.length"
      :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
      :sending="col.sending.value" :info-description="col.info"
      agent-name="Curador de backlog"
      @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
      @add="col.adicionar" @ask="col.perguntar"
    >
      <CoreListRow
        v-for="x in sinais.visiveis" :key="x.code" flat clickable
        @click="abrirSinal(x.code)"
      >
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ x.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ x.t }}</CoreText>
            <CoreBadge :tone="origemTone(x.origem)" size="xs">{{ x.origem }}</CoreBadge>
            <CoreText v-if="x.occ > 1" variant="caption" tone="muted" as="span">{{ x.occ }} ocorrências</CoreText>
          </CoreCluster>
          <CoreText v-if="x.tema" variant="mono" tone="success" as="span">→ tema {{ x.tema }}</CoreText>
          <CoreText v-else-if="x.dedup" variant="mono" tone="ai" as="span">✦ possível duplicata de {{ x.dedup }}</CoreText>
          <CoreText v-else-if="x.motivo" variant="mono" tone="subtle" as="span">motivo: {{ x.motivo }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge :tone="estadoTone[x.estado]" size="xs">{{ x.estado }}</CoreBadge>
          <PdChevron />
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <CorePanel v-if="rodada.atas.length" icon="ScrollText" title="Atas de triagem" :count="rodada.atas.length" code="registro-de-triagem" padding="none">
      <CoreListRow v-for="(a, i) in rodada.atas" :key="i" flat>
        <CoreStack gap="none">
          <CoreText variant="body" weight="medium" as="span">Rodada de {{ a.q }}</CoreText>
          <CoreText variant="caption" tone="muted" as="span">{{ a.itens.map(it => it.code + ' → ' + it.acao).join(' · ') }}</CoreText>
        </CoreStack>
        <template #end><CoreBadge tone="neutral" size="xs">ata</CoreBadge></template>
      </CoreListRow>
    </CorePanel>

    <PdSinalDrawer v-model:open="drawerOpen" :code="drawerCode" @mesclar="abrirMescla" />
    <PdMesclaDialog v-model:open="mesclaOpen" :code="mesclaCode" @confirm="confirmarMescla" />
  </PdPage>
</template>
