<script setup lang="ts">
/**
 * PdColecaoIA — coleção AI-first reutilizável (padrão "ai-first-collection").
 *
 * Casca genérica para QUALQUER coleção do dossiê (stakeholders, entrevistas,
 * jornada, material, premissas, lacunas). Cuida do drawer contextual (Conversa /
 * Formulário / Sugestões), da faixa de pendências e das ações no header.
 * O componente é "burro" quanto ao domínio: o PAI conecta os eventos aos
 * comandos (accept → AddStakeholder, ask → chamar o agente, etc.) e renderiza a
 * lista confirmada no slot default (linhas, tabela ou timeline — livre).
 *
 *   <PdColecaoIA
 *     title="Stakeholders" icon="Users" code="stakeholder_get_v1"
 *     :count="confirmados.length" :suggestions="pendentes" :fields="campos" :messages="msgs"
 *     @accept="aceitar" @dismiss="descartar" @add="adicionarManual" @ask="perguntarIA">
 *     <CoreListRow v-for="s in confirmados" :key="s.key" flat> … </CoreListRow>
 *   </PdColecaoIA>
 */
import { ref, reactive, computed, watch, onUnmounted } from 'vue'
import {
  CorePanel, CoreButton, CoreMenu, CoreDrawer, CoreSegmented, CoreField, CoreInput, CoreSelect,
  CoreTextarea, CoreText, CoreBadge, CoreCard, CoreEmpty, CoreIcon, CoreChatComposer,
  CoreStack, CoreCluster, CoreDivider,
} from '@andregutierrez/core-ui'
import type { MenuItem } from '@andregutierrez/core-ui'

export type ColecaoTone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'
export interface ColecaoField { key: string; label: string; type?: 'text' | 'textarea' | 'select'; options?: { value: string; label: string }[]; placeholder?: string; required?: boolean }
export interface ColecaoProposta { id: string; title: string; badge?: string; badgeTone?: ColecaoTone; sub?: string; meta?: string }
export interface ColecaoMsg { role: 'ai' | 'me'; text: string }

const props = withDefaults(defineProps<{
  title: string
  icon?: string
  code?: string
  panelId?: string
  count?: number
  suggestions: ColecaoProposta[]
  fields: ColecaoField[]
  messages: ColecaoMsg[]
  sending?: boolean
  scopeLabel?: string
  /** Texto do drawer "Sobre" explicando o que a seção reúne. Tem fallback genérico. */
  infoDescription?: string
  /** Nome do agente de IA que alimenta a seção (ex.: "Agente pesquisador"). */
  agentName?: string
  /** O que o agente faz nesta seção. Tem fallback genérico. */
  agentDescription?: string
  /** Título da página, exibido na barra do modo "tela cheia". */
  pageTitle?: string
}>(), { sending: false })

// Conteúdo do drawer "Sobre" — usa props quando fornecidas, senão fallback genérico.
const infoText = computed(() =>
  props.infoDescription
  ?? `Esta seção reúne ${props.title.toLowerCase()} do dossiê. Cada item tem proveniência explícita: origem humana (entrada manual) ou de IA (sugestões de agentes que você revisa e aceita).`,
)
const agentLabel = computed(() => props.agentName ?? 'Agente de descoberta')
const agentText = computed(() =>
  props.agentDescription
  ?? `Analisa o material do dossiê e propõe itens para ${props.title.toLowerCase()}. As propostas ficam em "Sugestões" para curadoria humana antes de entrarem na lista — nada é confirmado sem você aceitar.`,
)

const emit = defineEmits<{
  accept: [p: ColecaoProposta]
  dismiss: [p: ColecaoProposta]
  acceptAll: []
  edit: [p: ColecaoProposta]
  add: [record: Record<string, string>]
  ask: [text: string]
  export: []
}>()

const open = ref(false)
const infoOpen = ref(false)
const full = ref(false)
const tab = ref<'chat' | 'form' | 'sug'>('chat')

// modo "tela cheia": trava o scroll do body e fecha no ESC
function onKeydown(e: KeyboardEvent) { if (e.key === 'Escape' && full.value) full.value = false }
watch(full, v => {
  document.body.style.overflow = v ? 'hidden' : ''
  if (v) document.addEventListener('keydown', onKeydown)
  else document.removeEventListener('keydown', onKeydown)
})
onUnmounted(() => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKeydown) })

const segOptions = computed(() => [
  { value: 'chat', label: 'Conversa' },
  { value: 'form', label: 'Formulário' },
  { value: 'sug', label: `Sugestões (${props.suggestions.length})` },
])

function openTab(t: 'chat' | 'form' | 'sug') { tab.value = t; open.value = true }
defineExpose({ open: (t: 'chat' | 'form' | 'sug' = 'chat') => openTab(t) })

// Menu de ações da seção (overflow "…") — consolida as ações secundárias.
const menuItems = computed<MenuItem[]>(() => [
  { value: 'form', label: 'Adicionar manualmente', icon: 'Plus' },
  { value: 'sug', label: props.suggestions.length ? `Revisar sugestões (${props.suggestions.length})` : 'Revisar sugestões', icon: 'Sparkles' },
  { value: 'full', label: full.value ? 'Restaurar' : 'Expandir', icon: full.value ? 'Minimize2' : 'Maximize2' },
  { value: 'export', label: 'Exportar seção', icon: 'Download', separator: true },
])
function onMenuSelect(value: string) {
  if (value === 'export') emit('export')
  else if (value === 'full') full.value = !full.value
  else openTab(value as 'form' | 'sug')
}

// formulário dinâmico
const form = reactive<Record<string, string>>({})
watch(() => props.fields, fs => fs.forEach(f => { if (!(f.key in form)) form[f.key] = '' }), { immediate: true })
const formValido = computed(() => props.fields.every(f => !f.required || (form[f.key] ?? '').trim().length > 0))
function submitForm() { if (!formValido.value) return; emit('add', { ...form }); props.fields.forEach(f => (form[f.key] = '')); open.value = false }

function editProp(p: ColecaoProposta) { emit('edit', p); tab.value = 'form' }
</script>

<template>
  <Teleport to="body" :disabled="!full">
    <div :class="['pd-collection', { 'pd-collection--full': full }]">
      <!-- barra do modo tela cheia: mantém o título da página visível -->
      <div v-if="full" class="pd-fullbar">
        <CoreCluster gap="xs" align="center">
          <CoreIcon name="FileText" :size="15" class="text-ink-3" />
          <CoreText variant="body" weight="semibold" as="span">{{ pageTitle ?? title }}</CoreText>
        </CoreCluster>
        <span class="pd-fullbar__spacer" />
        <CoreButton variant="secondary" size="sm" icon-left="Minimize2" @click="full = false">Restaurar</CoreButton>
      </div>

      <CorePanel
        :id="panelId" :icon="icon" :title="title" :count="count" :code="code" padding="none"
        :class="['pd-panel', { 'pd-panel--full': full }]"
      >
        <template #actions>
          <CoreButton variant="ai-subtle" size="sm" icon-only="Sparkles" :aria-label="`Pedir à IA — ${title}`" :title="`Pedir à IA — ${title}`" @click="openTab('chat')" />
          <CoreButton size="sm" variant="ghost" icon-only="Info" :aria-label="`Sobre ${title}`" :title="`Sobre ${title}`" @click="infoOpen = true" />
          <CoreMenu :items="menuItems" side="right" @select="onMenuSelect">
            <CoreButton size="sm" variant="ghost" icon-only="Ellipsis" :aria-label="`Ações de ${title}`" />
          </CoreMenu>
        </template>

        <!-- lista confirmada (fonte de verdade) — renderizada pelo pai -->
        <div :class="['pd-body', { 'pd-body--full': full }]">
          <slot />
        </div>

        <!-- faixa de pendências da IA, dentro do box -->
        <button v-if="suggestions.length" type="button" class="pd-strip" @click="openTab('sug')">
          <CoreIcon name="Sparkles" :size="13" />
          <span><strong>{{ suggestions.length }}</strong> {{ suggestions.length === 1 ? 'sugestão da IA pendente' : 'sugestões da IA pendentes' }}</span>
          <span class="pd-strip__arrow">Revisar →</span>
        </button>
      </CorePanel>
    </div>
  </Teleport>

  <CoreDrawer v-model="open" side="right" size="md">
    <template #header>
      <CoreCluster gap="xs" align="center">
        <CoreIcon name="Sparkles" :size="15" class="text-ai-500" />
        <CoreText variant="body" weight="semibold" as="span">Gestão</CoreText>
        <CoreBadge tone="ai" size="xs">{{ scopeLabel ?? title }}</CoreBadge>
      </CoreCluster>
    </template>

    <CoreStack gap="md">
      <CoreSegmented v-model="tab" :options="segOptions" tone="ai" />

      <!-- Conversa -->
      <div v-show="tab === 'chat'" class="pd-chat">
        <CoreStack gap="sm" class="pd-chat__msgs">
          <div v-for="(m, i) in messages" :key="i" :class="['pd-msg', m.role === 'me' ? 'is-me' : 'is-ai']">{{ m.text }}</div>
          <CoreText v-if="!messages.length" variant="caption" tone="subtle">
            Peça em linguagem natural — ex.: “adicione o diretor de marketing que decide”. Vou propor; você revisa em Sugestões.
          </CoreText>
        </CoreStack>
        <CoreChatComposer placeholder="Escreva um pedido…" :sending="sending" @submit="(t: string) => emit('ask', t)" />
      </div>

      <!-- Formulário -->
      <CoreStack v-show="tab === 'form'" gap="sm">
        <CoreText variant="caption" tone="subtle">Entrada manual — proveniência humana.</CoreText>
        <CoreField v-for="f in fields" :key="f.key" :label="f.label" :required="f.required">
          <CoreSelect v-if="f.type === 'select'" v-model="form[f.key]" :options="f.options ?? []" :placeholder="f.placeholder" />
          <CoreTextarea v-else-if="f.type === 'textarea'" v-model="form[f.key]" :rows="3" :placeholder="f.placeholder" />
          <CoreInput v-else v-model="form[f.key]" :placeholder="f.placeholder" />
        </CoreField>
        <CoreCluster gap="xs" justify="end">
          <CoreButton variant="ghost" @click="open = false">Cancelar</CoreButton>
          <CoreButton variant="primary" icon-left="Plus" :disabled="!formValido" @click="submitForm">Adicionar</CoreButton>
        </CoreCluster>
      </CoreStack>

      <!-- Sugestões -->
      <CoreStack v-show="tab === 'sug'" gap="sm">
        <CoreCluster gap="sm" align="center">
          <CoreText variant="caption" tone="subtle">Propostas de agentes e do chat.</CoreText>
          <span style="flex:1" />
          <CoreButton v-if="suggestions.length" variant="ai-subtle" size="sm" icon-left="Check" @click="emit('acceptAll')">Aceitar todas</CoreButton>
        </CoreCluster>

        <CoreEmpty v-if="!suggestions.length" icon="Sparkles" title="Nenhuma sugestão pendente" description="Propostas de agentes e do chat aparecem aqui." />

        <CoreCard v-for="p in suggestions" :key="p.id" variant="subtle" border-tone="ai" padding="sm">
          <CoreStack gap="xs">
            <CoreCluster gap="xs" align="center">
              <CoreText variant="body" weight="medium" as="span">{{ p.title }}</CoreText>
              <CoreBadge v-if="p.badge" :tone="p.badgeTone ?? 'neutral'" size="xs">{{ p.badge }}</CoreBadge>
            </CoreCluster>
            <CoreText v-if="p.sub" variant="caption" tone="muted" as="span">{{ p.sub }}</CoreText>
            <CoreText v-if="p.meta" variant="caption" tone="subtle" as="span">{{ p.meta }}</CoreText>
            <CoreCluster gap="xs" justify="end">
              <CoreButton variant="ghost" size="sm" @click="emit('dismiss', p)">Descartar</CoreButton>
              <CoreButton variant="secondary" size="sm" icon-left="SquarePen" @click="editProp(p)">Editar</CoreButton>
              <CoreButton variant="ai" size="sm" icon-left="Check" @click="emit('accept', p)">Aceitar</CoreButton>
            </CoreCluster>
          </CoreStack>
        </CoreCard>
      </CoreStack>
    </CoreStack>
  </CoreDrawer>

  <!-- Drawer "Sobre" — explica a seção e o agente de IA que a alimenta -->
  <CoreDrawer v-model="infoOpen" side="right" size="sm">
    <template #header>
      <CoreCluster gap="xs" align="center">
        <CoreIcon name="Info" :size="15" class="text-ink-3" />
        <CoreText variant="body" weight="semibold" as="span">Sobre a seção</CoreText>
        <CoreBadge tone="neutral" size="xs">{{ scopeLabel ?? title }}</CoreBadge>
      </CoreCluster>
    </template>

    <CoreStack gap="md">
      <!-- O que é -->
      <CoreStack gap="xs">
        <CoreCluster gap="xs" align="center">
          <CoreIcon v-if="icon" :name="icon" :size="14" class="text-ink-3" />
          <CoreText variant="overline" tone="subtle">{{ title }}</CoreText>
        </CoreCluster>
        <CoreText variant="body" tone="muted">{{ infoText }}</CoreText>
      </CoreStack>

      <CoreDivider />

      <!-- Agente de IA -->
      <CoreStack gap="xs">
        <CoreCluster gap="xs" align="center">
          <CoreIcon name="Sparkles" :size="14" class="text-ai-500" />
          <CoreText variant="overline" tone="subtle">Agente · {{ agentLabel }}</CoreText>
        </CoreCluster>
        <CoreText variant="body" tone="muted">{{ agentText }}</CoreText>
        <CoreCluster v-if="code" gap="xs" align="center">
          <CoreText variant="caption" tone="subtle" as="span">Ferramenta</CoreText>
          <CoreBadge tone="info" size="xs">{{ code }}</CoreBadge>
        </CoreCluster>
      </CoreStack>

      <CoreDivider />

      <!-- Proveniência -->
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Proveniência</CoreText>
        <CoreCluster gap="xs" align="center">
          <CoreBadge tone="ai" size="xs">IA ✓</CoreBadge>
          <CoreText variant="caption" tone="muted" as="span">sugerido por agente, revisado e aceito por você</CoreText>
        </CoreCluster>
        <CoreCluster gap="xs" align="center">
          <CoreBadge tone="neutral" size="xs">humano</CoreBadge>
          <CoreText variant="caption" tone="muted" as="span">inserido manualmente</CoreText>
        </CoreCluster>
      </CoreStack>

      <!-- conteúdo extra opcional do pai -->
      <slot name="info" />

      <CoreCluster gap="xs" justify="end">
        <CoreButton variant="secondary" @click="infoOpen = false">Fechar</CoreButton>
      </CoreCluster>
    </CoreStack>
  </CoreDrawer>
</template>

<style scoped>
/* ───────────────────────── modo tela cheia ───────────────────────── */
.pd-collection--full {
  position: fixed;
  inset: 0;
  z-index: 300;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 20px 20px;
  background: var(--core-paper);
  overflow: hidden;
}
.pd-fullbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  padding: 4px 2px 10px;
  border-bottom: 1px solid var(--core-line-2);
}
.pd-fullbar__spacer { flex: 1; }

/* no modo full o painel ocupa o resto e a lista rola internamente */
.pd-collection--full :deep(.pd-panel) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.pd-collection--full :deep(.pd-panel > div) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.pd-body--full {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.pd-strip {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 9px 14px; border: 0; border-top: 1px solid var(--core-line-2);
  border-left: 2px solid var(--core-ai-500); background: var(--core-ai-tint);
  color: var(--core-ai-700); font: inherit; font-size: var(--core-text-xs);
  cursor: pointer; text-align: left;
}
.pd-strip:hover { background: var(--core-ai-50); }
.pd-strip__arrow { margin-left: auto; font-weight: 600; }

.pd-chat { display: flex; flex-direction: column; gap: 10px; }
.pd-chat__msgs { max-height: 46vh; overflow-y: auto; }
.pd-msg { max-width: 88%; font-size: var(--core-text-sm); line-height: 1.5; padding: 9px 12px; border-radius: 10px; }
.pd-msg.is-ai { align-self: flex-start; background: var(--core-paper-2); color: var(--core-ink); border-bottom-left-radius: 3px; }
.pd-msg.is-me { align-self: flex-end; background: var(--core-500); color: #fff; border-bottom-right-radius: 3px; }
</style>
