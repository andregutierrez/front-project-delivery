<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CoreGrid, CoreCluster, CoreText, CoreBadge, CoreButton,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdSubnav, { type SubnavItem } from '@/components/PdSubnav.vue'
import TemaGeral from '@/components/tema/TemaGeral.vue'
import TemaImersao from '@/components/tema/TemaImersao.vue'
import TemaQualitativa from '@/components/tema/TemaQualitativa.vue'
import TemaQuantitativa from '@/components/tema/TemaQuantitativa.vue'
import TemaCompetitivo from '@/components/tema/TemaCompetitivo.vue'
import TemaSintese from '@/components/tema/TemaSintese.vue'
import TemaHipoteses from '@/components/tema/TemaHipoteses.vue'
import { useTemaStore } from '@/store/tema'
import type { Etapa } from '@/types'

const route = useRoute()
const router = useRouter()
const tema = useTemaStore()

const VISTAS = {
  geral: TemaGeral, imersao: TemaImersao, qualitativa: TemaQualitativa,
  quantitativa: TemaQuantitativa, competitivo: TemaCompetitivo, sintese: TemaSintese,
  hipoteses: TemaHipoteses,
}

const etapa = computed<Etapa>(() => {
  const q = route.query.etapa as string | undefined
  return (q && q in VISTAS ? q : 'geral') as Etapa
})
const vista = computed(() => VISTAS[etapa.value])

const itens = computed<SubnavItem[]>(() => [
  { key: 'geral', label: 'Visão geral', icon: 'LayoutGrid' },
  { key: 'imersao', label: 'Imersão', icon: 'BookOpen' },
  { key: 'qualitativa', label: 'Qualitativa', icon: 'Mic', badge: tema.subBadge('qualitativa') },
  { key: 'quantitativa', label: 'Quantitativa', icon: 'Database' },
  { key: 'competitivo', label: 'Competitivo', icon: 'Columns3', badge: tema.subBadge('competitivo') },
  { key: 'sintese', label: 'Síntese', icon: 'GitMerge' },
  { key: 'hipoteses', label: 'Hipóteses · Validação', icon: 'Lightbulb' },
])

function navSub(key: string) {
  router.push({ query: { etapa: key } })
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <PdPage>
    <CoreCluster gap="sm" align="center">
      <CoreButton variant="ghost" size="sm" icon-left="ArrowLeft" @click="router.push('/temas')">Temas</CoreButton>
      <CoreText variant="mono" tone="subtle" as="span">F01 · investigação · de SIG-042</CoreText>
    </CoreCluster>
    <CoreCluster gap="sm" align="center">
      <CoreText variant="h3" as="h1">DOS-007 · Exportação de relatórios</CoreText>
      <CoreBadge tone="warning">Drafting</CoreBadge>
    </CoreCluster>

    <CoreGrid :columns="'200px minmax(0,1fr)'" gap="md">
      <PdSubnav :items="itens" :active="etapa" @select="navSub" />
      <component :is="vista" @nav="navSub" />
    </CoreGrid>
  </PdPage>
</template>
