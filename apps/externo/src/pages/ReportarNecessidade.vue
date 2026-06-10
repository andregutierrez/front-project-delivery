<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreContainer,
  CoreSection,
  CorePageHeader,
  CoreBreadcrumb,
  CoreTwoColumns,
  CoreStack,
  CoreCluster,
  CoreCard,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreIcon,
  CoreChatMessageList,
  CoreChatComposer,
  CoreCallout,
  CoreScrollArea,
} from '@andregutierrez/core-ui'
import PdPanel from '@/components/PdPanel.vue'
import PdSignalPreview from '@/components/PdSignalPreview.vue'
import { useChatColetaStore } from '@/stores/chatColeta'

const breadcrumb = computed(() => [
  { label: 'ProjectsDelivery' },
  { label: 'Portal Externo' },
  { label: 'Reportar necessidade' },
])

const router = useRouter()
const chat = useChatColetaStore()

onMounted(() => {
  if (chat.fase === 0) chat.iniciar()
})

function onNovoSinal() {
  chat.reiniciar()
}
</script>

<template>
  <CorePageHeader
    eyebrow="F01 · Descoberta"
    title="Reportar uma necessidade"
    description="Conte o que está acontecendo. A IA vai organizar e estruturar o relato para você."
  >
    <template #actions>
      <CoreBadge tone="info" size="sm">Portal de Entrada</CoreBadge>
    </template>
    <template #meta>
      <CoreBreadcrumb :items="breadcrumb" />
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <!-- ── Estado de sucesso ──────────────────────────────────────────── -->
      <CoreContainer v-if="chat.concluido" size="sm" padding="none">
        <CoreCard border-tone="success" padding="lg">
          <CoreStack gap="md" align="center">
            <CoreIcon name="CircleCheck" :size="48" color="var(--core-success-500)" />
            <CoreText variant="h4" tone="success" align="center">Sinal registrado!</CoreText>
            <CoreText variant="mono" tone="success" weight="bold">{{ chat.codigoRegistrado }}</CoreText>
            <CoreText variant="body" tone="muted" align="center">
              A equipe de produto vai analisar seu sinal. Você receberá uma notificação quando houver
              atualização. Tempo médio de resposta:
              <CoreText as="span" variant="body" weight="semibold">2 dias úteis</CoreText>.
            </CoreText>
            <CoreCluster gap="sm" justify="center">
              <CoreButton variant="primary" icon-left="Plus" @click="onNovoSinal">Reportar outro</CoreButton>
              <CoreButton variant="secondary" icon-left="Bell" @click="router.push('/notificacoes')">Ver notificações</CoreButton>
            </CoreCluster>
          </CoreStack>
        </CoreCard>
      </CoreContainer>

      <!-- ── Fluxo de coleta ───────────────────────────────────────────── -->
      <CoreTwoColumns v-else split="2/3" gap="md">
        <template #left>
          <CorePanel icon="Bot" title="Assistente IA · Coleta de necessidade" padding="none">
            <template #actions>
              <CoreBadge tone="ai" size="xs">agent-demanda</CoreBadge>
            </template>

            <CoreScrollArea max-height="500px" padding="sm">
              <CoreChatMessageList
                :messages="chat.messages"
                :auto-scroll="true"
                empty-icon="MessageSquare"
                empty-title="Iniciando conversa…"
                empty-description="A IA vai te guiar passo a passo."
              />
            </CoreScrollArea>

            <CoreCallout
              v-if="chat.sinal.evidencia"
              tone="success"
              icon="Image"
              :title="chat.sinal.evidencia.nome"
              :dismissible="true"
              @dismiss="chat.removerEvidencia()"
            />

            <CoreChatComposer
              placeholder="Digite sua resposta…"
              :sending="chat.typing"
              :max-rows="100"
              @submit="chat.enviar"
            />
          </CorePanel>
        </template>

        <template #right>
          <CoreStack gap="md">
            <PdSignalPreview :sinal="chat.sinal" />

            <CorePanel icon="Info" title="O que a IA vai estruturar" padding="md">
              <CoreStack gap="sm">
                <CoreText variant="caption">
                  <CoreText as="span" variant="caption" weight="medium">Título</CoreText> — resumo da dor em uma linha
                </CoreText>
                <CoreText variant="caption">
                  <CoreText as="span" variant="caption" weight="medium">Dor identificada</CoreText> — o problema real, separado da solução
                </CoreText>
                <CoreText variant="caption">
                  <CoreText as="span" variant="caption" weight="medium">Dimensão</CoreText> — quem é afetado e em que escala
                </CoreText>
                <CoreText variant="caption">
                  <CoreText as="span" variant="caption" weight="medium">Perguntas em aberto</CoreText> — lacunas para a triagem investigar
                </CoreText>
                <CoreText variant="caption">
                  <CoreText as="span" variant="caption" weight="medium">Sugestão</CoreText> — se você tiver alguma ideia
                </CoreText>
              </CoreStack>
            </CorePanel>
          </CoreStack>
        </template>
      </CoreTwoColumns>
    </CoreSection>
  </CoreContainer>
</template>

<style scoped>
/* Balão da IA: canto inferior-esquerdo reto */
:deep(.items-start > .rounded-md) {
  border-radius: var(--core-radius-md, 7px) var(--core-radius-md, 7px) var(--core-radius-md, 7px) 0;
}
/* Balão do usuário: canto inferior-direito reto */
:deep(.items-end > .rounded-md) {
  border-radius: var(--core-radius-md, 7px) var(--core-radius-md, 7px) 0 var(--core-radius-md, 7px);
}
</style>
