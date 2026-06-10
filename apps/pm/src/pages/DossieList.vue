<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreIcon,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import PdListRow from '@/components/PdListRow.vue'
import { useDossiesStore } from '@/stores/dossies'
import { relativeTime } from '@/utils/relativeTime'
import type { DossieState } from '@/types/domain'

const dossiesStore = useDossiesStore()
const router = useRouter()

const STATE_LABEL: Record<DossieState, string> = { Drafting: 'Rascunho', Validated: 'Validado' }
const STATE_TONE: Record<DossieState, 'warning' | 'success'> = { Drafting: 'warning', Validated: 'success' }
const STATE_ACCENT: Record<DossieState, 'accent' | 'success'> = { Drafting: 'accent', Validated: 'success' }

onMounted(() => dossiesStore.carregar())
</script>

<template>
  <CorePageHeader
    eyebrow="F01 · Descoberta"
    title="Dossiês"
    description="Cada dossiê consolida imersão, pesquisa qualitativa e hipóteses de um tema."
  >
    <template #actions>
      <CoreCluster gap="sm" align="center" :wrap="false">
        <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
        <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/sinais')">
          Voltar aos sinais
        </CoreButton>
      </CoreCluster>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreEmpty v-if="dossiesStore.loading" icon="LoaderCircle" title="Carregando dossiês…" description="Aguarde enquanto buscamos os dados." />
      <CoreEmpty v-else-if="dossiesStore.error" icon="CircleAlert" :title="dossiesStore.error" description="Verifique a conexão com o servidor e tente novamente." />
      <CoreEmpty
        v-else-if="dossiesStore.lista.length === 0"
        icon="FolderOpen"
        title="Nenhum dossiê criado"
        description="Selecione um sinal promovido na tela de Feed e crie o primeiro dossiê."
      />

      <CoreStack v-else gap="sm">
        <CoreText variant="caption" tone="subtle">
          {{ dossiesStore.lista.length }} dossiê{{ dossiesStore.lista.length !== 1 ? 's' : '' }}
        </CoreText>

        <PdListRow
          v-for="dossie in dossiesStore.lista"
          :key="dossie.key"
          clickable
          :accent="STATE_ACCENT[dossie.state]"
          @click="router.push(`/dossies/${dossie.key}`)"
        >
          <CoreStack gap="xs">
            <CoreCluster gap="xs">
              <CoreText variant="mono" tone="subtle" as="span">{{ dossie.code }}</CoreText>
              <CoreText variant="body" weight="semibold" as="span">{{ dossie.title }}</CoreText>
              <CoreBadge :tone="STATE_TONE[dossie.state]" size="xs">{{ STATE_LABEL[dossie.state] }}</CoreBadge>
            </CoreCluster>
            <CoreCluster gap="xs" align="center">
              <CoreIcon name="Signal" :size="11" class="text-ink-3" />
              <CoreText variant="mono" tone="subtle" as="span">{{ dossie.signalCode }}</CoreText>
              <CoreText variant="caption" tone="subtle" as="span">· {{ relativeTime(dossie.openedAt) }}</CoreText>
            </CoreCluster>
          </CoreStack>
          <template #end>
            <CoreIcon name="ChevronRight" :size="14" class="text-ink-4" />
          </template>
        </PdListRow>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
