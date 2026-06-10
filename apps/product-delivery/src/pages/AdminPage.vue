<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  CoreViewSwitcher, CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton,
  CoreGrid, CoreIcon, CoreFormDialog, CoreField, CoreInput, CoreSelect, useToast,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdChevron from '@/components/PdChevron.vue'
import { useFioStore } from '@/store/fio'

const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

const vista = ref<'projetos' | 'plugins'>('projetos')
const vistaOpcoes = [
  { value: 'projetos', label: 'Projetos & usuários', icon: 'FolderKanban' },
  { value: 'plugins', label: 'Plugins & observabilidade', icon: 'Puzzle' },
]

const projetos = [
  { nome: 'ProjectsDelivery', estado: 'ativo', sub: '3 iniciativas · 12 identidades · orçamento Q2 alocado' },
  { nome: 'Portal do Cliente', estado: 'pausado', sub: '1 iniciativa · 4 identidades' },
]
const plugins = [
  { f: 'F01', nome: 'discovery-plugin', sub: 'captador · pesquisador · hipotesador', estado: 'instalado' },
  { f: 'F02', nome: 'requirements-plugin', sub: 'agente de requisitos · ledger', estado: 'instalado' },
  { f: 'F03', nome: 'architecture-plugin', sub: 'guia-de-estruturação · guia-de-decisão', estado: 'instalado' },
  { f: 'F05', nome: 'implementation-plugin', sub: 'decompositor de tasks · revisor', estado: 'atualização' },
  { f: '—', nome: 'agents_invoke_v1', sub: 'orquestrador central — ainda não está no servidor', estado: 'planejado' },
]
const observ = [
  { icon: 'Database', t: 'PostgreSQL · service-core-delivery', sub: 'latência média 12ms · 99.98% uptime', estado: 'saudável', tone: 'success' as const },
  { icon: 'Bot', t: 'Fila de propostas dos agentes', sub: '14 propostas hoje · 9 aceitas · 3 descartadas · 2 pendentes', estado: 'ativo', tone: 'ai' as const },
  { icon: 'Mail', t: 'E-mail transacional', sub: 'convites de pesquisa + notificações de exportação', estado: 'ok', tone: 'success' as const },
  { icon: 'Github', t: 'GitHub · PRs e fitness no CI', sub: 'PR #187 · fitness ff-queue', estado: 'atenção', tone: 'warning' as const },
]

const convidarOpen = ref(false)
const novo = reactive({ nome: '', papel: 'Dev' })
const papeis = [{ value: 'PM', label: 'PM' }, { value: 'TL', label: 'TL' }, { value: 'Dev', label: 'Dev' }, { value: 'Externo', label: 'Externo' }]
function convidar() {
  if (!novo.nome.trim()) return
  fioStore.convidar(novo.nome.trim(), novo.papel)
  toast.success(`${novo.nome} convidado — vínculo: convite pendente.`)
  novo.nome = ''
  convidarOpen.value = false
}

function pluginTone(e: string) { return e === 'instalado' ? 'success' : e === 'atualização' ? 'warning' : 'neutral' }
function vinculoTone(v: string) { return v.includes('✓') ? 'success' : 'warning' }
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Governança · Admin · padrão AI-first"
      title="Administração"
      subtitle="Projetos, identidades (SSO ↔ interno), plugins por fase e observabilidade."
    />

    <CoreCluster gap="sm" align="center">
      <CoreViewSwitcher v-model="vista" :options="vistaOpcoes" />
    </CoreCluster>

    <CoreGrid v-if="vista === 'projetos'" :columns="2" gap="md">
      <CorePanel icon="FolderKanban" title="Projetos" :count="projetos.length" padding="none">
        <CoreListRow v-for="p in projetos" :key="p.nome" flat>
          <CoreStack gap="none">
            <CoreCluster gap="xs" align="center">
              <CoreText variant="body" weight="medium" as="span">{{ p.nome }}</CoreText>
              <CoreBadge :tone="p.estado === 'ativo' ? 'success' : 'neutral'" size="xs">{{ p.estado }}</CoreBadge>
            </CoreCluster>
            <CoreText variant="caption" tone="muted" as="span">{{ p.sub }}</CoreText>
          </CoreStack>
          <template #end><PdChevron /></template>
        </CoreListRow>
      </CorePanel>

      <CorePanel icon="Users" title="Identidades (SSO ↔ interno)" :count="fio.identidades.length" padding="none">
        <template #actions>
          <CoreButton variant="secondary" size="sm" icon-left="Plus" @click="convidarOpen = true">Convidar</CoreButton>
        </template>
        <CoreListRow v-for="id in fio.identidades" :key="id.nome" flat>
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ id.nome }}</CoreText>
            <CoreBadge tone="neutral" size="xs">{{ id.papel }}</CoreBadge>
          </CoreCluster>
          <template #end><CoreBadge :tone="vinculoTone(id.vinculo)" size="xs">{{ id.vinculo }}</CoreBadge></template>
        </CoreListRow>
      </CorePanel>
    </CoreGrid>

    <CoreGrid v-else :columns="2" gap="md">
      <CorePanel icon="Puzzle" title="Plugins & skills por fase" :count="plugins.length" padding="none">
        <CoreListRow v-for="pl in plugins" :key="pl.nome" flat>
          <template #start><CoreText variant="mono" tone="subtle" as="span">{{ pl.f }}</CoreText></template>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ pl.nome }}</CoreText>
            <CoreText variant="caption" tone="muted" as="span">{{ pl.sub }}</CoreText>
          </CoreStack>
          <template #end><CoreBadge :tone="pluginTone(pl.estado)" size="xs">{{ pl.estado }}</CoreBadge></template>
        </CoreListRow>
      </CorePanel>

      <CorePanel icon="Radio" title="Observabilidade & integrações" padding="none">
        <CoreListRow v-for="o in observ" :key="o.t" flat>
          <template #start><CoreIcon :name="o.icon" :size="15" /></template>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ o.t }}</CoreText>
            <CoreText variant="caption" tone="muted" as="span">{{ o.sub }}</CoreText>
          </CoreStack>
          <template #end><CoreBadge :tone="o.tone" size="xs">{{ o.estado }}</CoreBadge></template>
        </CoreListRow>
      </CorePanel>
    </CoreGrid>

    <CoreFormDialog v-model="convidarOpen" title="Convidar identidade" save-label="Convidar" @submit="convidar">
      <CoreStack gap="sm">
        <CoreField label="Nome ou e-mail" required><CoreInput v-model="novo.nome" placeholder="ex.: nome@empresa.com" /></CoreField>
        <CoreField label="Papel"><CoreSelect v-model="novo.papel" :options="papeis" /></CoreField>
      </CoreStack>
    </CoreFormDialog>
  </PdPage>
</template>
