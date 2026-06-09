<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreContainer,
  CoreSection,
  CorePageHeader,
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
  CoreDivider,
  CoreScrollArea,
  CoreBreadcrumb,
} from '@andregutierrez/core-ui'
import PdSignalPreview from '@/components/PdSignalPreview.vue'
import { useChatColetaStore } from '@/stores/chatColeta'

const breadcrumb = computed(() => [
  { label: 'ProjectsDelivery' },
  { label: 'Portal Externo' },
  { label: 'Reportar necessidade' },
])

const router = useRouter()
const chat = useChatColetaStore()

const chatListRef = ref<InstanceType<typeof CoreChatMessageList> | null>(null)
const bottomAnchorRef = ref<HTMLDivElement | null>(null)

watch(
  () => chat.messages.length,
  async () => {
    await nextTick()
    bottomAnchorRef.value?.scrollIntoView({ block: 'end' })
  },
)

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
      breadcrumb :items="breadcrumb"
    >
      <template #actions>
        <CoreBadge tone="info" size="sm">Portal de Entrada</CoreBadge>
      </template>
    </CorePageHeader>
<CoreContainer size="xl">


    <CoreSection padding="sm">
      <!-- ── Estado de sucesso ──────────────────────────────────────────── -->
      <CoreContainer v-if="chat.concluido" size="sm" padding="none">
      <CoreCard border-tone="success" padding="lg">
        <CoreStack gap="md" align="center">
          <CoreIcon name="CircleCheck" :size="48" :color="`var(--core-success-500)`" />
          <CoreText variant="h4" tone="success" align="center">Sinal registrado!</CoreText>
          <CoreText variant="mono" tone="success" weight="bold">
            {{ chat.codigoRegistrado }}
          </CoreText>
          <CoreText variant="body" tone="muted" align="center">
            A equipe de produto vai analisar seu sinal. Você receberá uma notificação quando houver
            atualização. Tempo médio de resposta: <CoreText as="span" variant="body" weight="semibold">2 dias úteis</CoreText>.
          </CoreText>
          <CoreCluster gap="sm" justify="center">
            <CoreButton variant="primary" icon-left="Plus" @click="onNovoSinal">
              Reportar outro
            </CoreButton>
            <CoreButton variant="secondary" icon-left="Bell" @click="router.push('/notificacoes')">
              Ver notificações
            </CoreButton>
          </CoreCluster>
        </CoreStack>
      </CoreCard>
      </CoreContainer>

      <!-- ── Fluxo de coleta ───────────────────────────────────────────── -->
      <CoreTwoColumns v-else split="2/3" gap="md">
        <template #left>
          <!-- painel do chat -->
          <CoreCard padding="none">
            <CoreStack gap="none">
              <!-- cabeçalho do painel -->
              <CoreCluster justify="between" align="center" gap="sm" :wrap="false" as="header" :style="{ background: 'var(--core-paper-2)', padding: '8px 12px'}">
                <CoreCluster gap="xs" align="center">
                  <CoreIcon name="Bot" :size="14" :color="`var(--core-ai-500, #5B5BD6)`" />
                  <CoreText variant="caption" weight="medium">Assistente IA · Coleta de necessidade</CoreText>
                </CoreCluster>
                <CoreBadge tone="ai" size="xs">agent-demanda</CoreBadge>
              </CoreCluster>

              <!-- área de mensagens com altura fixa e scroll -->
              <CoreScrollArea max-height="500px" padding="sm">
                <CoreChatMessageList
                  ref="chatListRef"
                  :messages="chat.messages"
                  :auto-scroll="true"
                  empty-icon="MessageSquare"
                  empty-title="Iniciando conversa…"
                  empty-description="A IA vai te guiar passo a passo."
                />
                <div ref="bottomAnchorRef" />
              </CoreScrollArea>

              <CoreCallout
                v-if="chat.sinal.evidencia"
                tone="success"
                icon="Image"
                :title="chat.sinal.evidencia.nome"
                :dismissible="true"
                @dismiss="chat.removerEvidencia()"
              />

              <CoreStack gap="none" as="footer" :style="{ '--core-surface': '#FAF7F1', '--core-paper': '#FFFFFF', overflow: 'hidden' }">
                <CoreChatComposer
                  placeholder="Digite sua resposta…"
                  :sending="chat.typing"
                  :max-rows="100"
                  @submit="chat.enviar"
                />
              </CoreStack>

            </CoreStack>
          </CoreCard>
        </template>

        <template #right>
          <CoreStack gap="md">

            <PdSignalPreview :sinal="chat.sinal" />

            <!-- card informativo -->
            <CoreCard padding="sm">
              <slot name="header">
                <CoreCluster gap="xs" align="center">
                  <CoreIcon name="Info" :size="14" :color="`var(--core-info-500, #0284C7)`" />
                  <CoreText variant="overline" tone="info">O que a IA vai estruturar</CoreText>
                </CoreCluster>
              </slot> 
              <CoreDivider spacing="sm"  />
              <slot name="content">
                <CoreStack gap="sm" >
                  <CoreText variant="caption">
                    <CoreText as="span" variant="caption" weight="medium">Título</CoreText>
                    — resumo da dor em uma linha
                  </CoreText>
                  <CoreText variant="caption">
                    <CoreText as="span" variant="caption" weight="medium">Dor identificada</CoreText>
                    — o problema real, separado da solução
                  </CoreText>
                  <CoreText variant="caption">
                    <CoreText as="span" variant="caption" weight="medium">Dimensão</CoreText>
                    — quem é afetado e em que escala
                  </CoreText>
                  <CoreText variant="caption">
                    <CoreText as="span" variant="caption" weight="medium">Perguntas em aberto</CoreText>
                    — lacunas para a triagem investigar
                  </CoreText>
                  <CoreText variant="caption">
                    <CoreText as="span" variant="caption" weight="medium">Sugestão</CoreText>
                    — se você tiver alguma ideia
                  </CoreText>
                </CoreStack>
              
              </slot>


                
                
            </CoreCard>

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
