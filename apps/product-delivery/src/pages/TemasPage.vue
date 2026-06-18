<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreSegmented, useToast,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdGauge from '@/components/PdGauge.vue'
import PdSearchInput from '@/components/PdSearchInput.vue'
import PdChevron from '@/components/PdChevron.vue'
import { useTemaStore } from '@/store/tema'

const router = useRouter()
const toast = useToast()
const tema = useTemaStore()

onMounted(async () => {
  await tema.carregarTemas()
  if (tema.apiOnline === false) toast.info('API offline — exibindo dados do seed.')
})

const busca = ref('')
const filtro = ref('')

const filtroOpcoes = [
  { value: '', label: 'Todos' },
  { value: 'Drafting', label: 'Drafting' },
  { value: 'Decidido', label: 'Decidido' },
  { value: 'Não avançado', label: 'Não avançado' },
]

const lista = computed(() => {
  const q = busca.value.toLowerCase()
  return tema.temas.filter(t =>
    (!filtro.value || t.estado.startsWith(filtro.value)) &&
    (!q || (t.code + ' ' + t.t).toLowerCase().includes(q)),
  )
})

function estadoTone(estado: string) {
  if (estado === 'Drafting') return 'warning'
  if (estado.startsWith('Decidido')) return 'success'
  return 'neutral'
}
function abrir(code: string) {
  if (code === 'DOS-007') router.push('/temas/DOS-007')
  else toast.info(`Protótipo acompanha o DOS-007 — ${code} é ilustrativo.`)
}
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="F01 · Descoberta" title="Temas (descobertas)"
      subtitle="Cada tema é uma investigação instanciada de um sinal promovido. Podem ser milhares — filtre e abra o detalhe."
    />

    <CoreCluster gap="sm" align="center">
      <PdSearchInput v-model="busca" placeholder="Buscar por código ou título…" />
      <CoreSegmented v-model="filtro" :options="filtroOpcoes" tone="brand" />
    </CoreCluster>

    <CorePanel icon="FolderOpen" title="Temas" :count="lista.length" code="dossier_get_v1" padding="none">
      <CoreListRow v-for="t in lista" :key="t.code" flat clickable @click="abrir(t.code)">
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ t.code }}</CoreText></template>
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ t.t }}</CoreText>
            <CoreBadge :tone="estadoTone(t.estado)" size="xs">{{ t.estado }}</CoreBadge>
          </CoreCluster>
          <CoreCluster gap="sm" align="center">
            <CoreText variant="mono" tone="subtle" as="span">de {{ t.sinal }} · atualizado {{ t.upd }}</CoreText>
            <PdGauge :value="t.prog" :tone="t.prog === 100 ? 'success' : 'brand'" />
          </CoreCluster>
        </CoreStack>
        <template #end><PdChevron /></template>
      </CoreListRow>
    </CorePanel>
  </PdPage>
</template>
