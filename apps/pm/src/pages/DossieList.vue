<script setup lang="ts">
import { ref, onMounted } from 'vue'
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
  CoreEmpty,
} from '@andregutierrez/core-ui'
import { useDossiesStore } from '@/stores/dossies'
import { useRouter } from 'vue-router'
import type { DossieState } from '@/types/domain'

const dossiesStore = useDossiesStore()
const router = useRouter()
const hoveredKey = ref<string | null>(null)

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger'

const STATE_LABEL: Record<DossieState, string> = {
  Drafting:  'Rascunho',
  Validated: 'Validado',
}

const STATE_TONE: Record<DossieState, BadgeTone> = {
  Drafting:  'neutral',
  Validated: 'success',
}

const STATE_ACCENT: Record<DossieState, string> = {
  Drafting:  'var(--core-color-brand-400, #60a5fa)',
  Validated: 'var(--core-color-success-500, #3b6d11)',
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `há ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days} dia${days !== 1 ? 's' : ''}`
  const months = Math.floor(days / 30)
  return `há ${months} mês${months !== 1 ? 'es' : ''}`
}

onMounted(() => dossiesStore.carregar())
</script>

<template>
  <CorePageHeader
    eyebrow="F01 · Descoberta"
    title="Dossiês"
    description="Cada dossiê consolida imersão, pesquisa qualitativa e hipóteses de um tema."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
      <CoreButton
        variant="secondary"
        icon-left="ArrowLeft"
        @click="router.push('/sinais')"
      >
        Voltar aos sinais
      </CoreButton>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreEmpty
        v-if="dossiesStore.loading"
        title="Carregando dossiês…"
        description="Aguarde enquanto buscamos os dados."
        icon="Loader"
      />

      <CoreEmpty
        v-else-if="dossiesStore.error"
        :title="dossiesStore.error"
        description="Verifique a conexão com o servidor e tente novamente."
        icon="AlertCircle"
      />

      <CoreEmpty
        v-else-if="dossiesStore.lista.length === 0"
        title="Nenhum dossiê criado"
        description="Selecione um sinal promovido na tela de Feed e crie o primeiro dossiê."
        icon="FolderOpen"
      />

      <template v-else>
        <!-- contador -->
        <CoreText variant="caption" tone="subtle" :style="{ marginBottom: '10px', display: 'block' }">
          {{ dossiesStore.lista.length }} dossiê{{ dossiesStore.lista.length !== 1 ? 's' : '' }}
        </CoreText>

        <CoreStack gap="sm">
          <div
            v-for="dossie in dossiesStore.lista"
            :key="dossie.key"
            :style="{ cursor: 'pointer' }"
            @click="router.push(`/dossies/${dossie.key}`)"
            @mouseenter="hoveredKey = dossie.key"
            @mouseleave="hoveredKey = null"
          >
            <CoreCard
              padding="none"
              :style="{
                borderLeft: `2.5px solid ${STATE_ACCENT[dossie.state]}`,
                boxShadow: hoveredKey === dossie.key ? '0 3px 12px rgba(0,0,0,.09)' : 'none',
                transition: 'box-shadow .15s',
                overflow: 'hidden',
              }"
            >
              <!-- cabeçalho do card -->
              <div :style="{ padding: '11px 16px 9px', display: 'flex', alignItems: 'flex-start', gap: '12px' }">
                <div :style="{ flex: 1, minWidth: 0 }">
                  <CoreCluster align="center" gap="xs" :style="{ marginBottom: '4px', flexWrap: 'wrap' }">
                    <CoreText variant="mono" tone="subtle">{{ dossie.code }}</CoreText>
                    <CoreText variant="body" weight="semibold">{{ dossie.title }}</CoreText>
                    <CoreBadge :tone="STATE_TONE[dossie.state]" size="xs">
                      {{ STATE_LABEL[dossie.state] }}
                    </CoreBadge>
                  </CoreCluster>
                </div>
                <CoreIcon name="ChevronRight" :size="13" />
              </div>

              <!-- rodapé do card -->
              <div
                :style="{
                  padding: '7px 16px 9px',
                  borderTop: '1px solid var(--core-border, #e5e7eb)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: 'var(--core-surface-subtle, #f9fafb)',
                }"
              >
                <CoreCluster align="center" gap="xs">
                  <CoreIcon name="Signal" :size="11" />
                  <CoreBadge tone="neutral" size="xs">{{ dossie.signalCode }}</CoreBadge>
                </CoreCluster>
                <CoreText variant="caption" tone="subtle" :style="{ marginLeft: 'auto' }">
                  {{ relativeTime(dossie.openedAt) }}
                </CoreText>
              </div>
            </CoreCard>
          </div>
        </CoreStack>
      </template>
    </CoreSection>
  </CoreContainer>
</template>
