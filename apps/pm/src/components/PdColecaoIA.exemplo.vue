<script setup lang="ts">
/**
 * EXEMPLO de uso do PdColecaoIA para a coleção de Stakeholders.
 * Mostra como o PAI conecta os eventos do componente aos comandos de domínio.
 * Copie o miolo para dentro da DossieDetalhe (ou de qualquer página de agregado).
 */
import { ref } from 'vue'
import { CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton } from '@andregutierrez/core-ui'
import PdListRow from '@/components/PdListRow.vue'
import PdColecaoIA, { type ColecaoProposta, type ColecaoField, type ColecaoMsg } from './PdColecaoIA.vue'

interface Stakeholder { key: string; nome: string; envolvimento: string; tone: 'danger' | 'info' | 'neutral'; via: 'human' | 'ai'; detalhe?: string }

const confirmados = ref<Stakeholder[]>([
  { key: 's1', nome: 'Gestor de Operações', envolvimento: 'Sente a dor', tone: 'danger', via: 'human', detalhe: 'INT-012 · 14 tickets' },
])
const pendentes = ref<ColecaoProposta[]>([
  { id: 'p1', title: 'Engenharia de Plataforma', badge: 'Opera', badgeTone: 'neutral', sub: 'Opera o serviço de exportação', meta: 'agente · de INT-012 · confiança média' },
])
const msgs = ref<ColecaoMsg[]>([])
const enviando = ref(false)

const campos: ColecaoField[] = [
  { key: 'nome', label: 'Ator / Papel', placeholder: 'Quem é essa pessoa ou perfil', required: true },
  { key: 'envolvimento', label: 'Envolvimento', type: 'select', required: true, options: [
    { value: 'Sente a dor', label: 'Sente a dor' }, { value: 'Decide', label: 'Decide' },
    { value: 'Opera', label: 'Opera' }, { value: 'Afetado indiretamente', label: 'Afetado indiretamente' },
  ] },
]
const TONE: Record<string, 'danger' | 'info' | 'neutral'> = { 'Sente a dor': 'danger', Decide: 'info', Opera: 'neutral', 'Afetado indiretamente': 'neutral' }

// → aqui você dispara o comando de domínio (AddStakeholderFromProposal) e remove a proposta
function aceitar(p: ColecaoProposta) {
  const badge = p.badge ?? 'Opera'
  confirmados.value.push({ key: p.id, nome: p.title, envolvimento: badge, tone: TONE[badge] ?? 'neutral', via: 'ai' })
  pendentes.value = pendentes.value.filter(x => x.id !== p.id)
}
function descartar(p: ColecaoProposta) { pendentes.value = pendentes.value.filter(x => x.id !== p.id) }
function aceitarTodas() { [...pendentes.value].forEach(aceitar) }
function adicionarManual(rec: Record<string, string>) {
  const nome = rec['nome'] ?? ''
  const envolvimento = rec['envolvimento'] ?? ''
  confirmados.value.push({ key: crypto.randomUUID(), nome, envolvimento, tone: TONE[envolvimento] ?? 'neutral', via: 'human' })
}
// → aqui você chama o agente; quando ele responder, faça msgs.push + pendentes.push(proposta)
function perguntarIA(texto: string) {
  msgs.value.push({ role: 'me', text: texto })
  enviando.value = true
  setTimeout(() => { // stub do agente
    enviando.value = false
    const prop: ColecaoProposta = { id: crypto.randomUUID(), title: texto, badge: 'Decide', badgeTone: 'info', meta: 'do chat · confiança média' }
    pendentes.value.push(prop)
    msgs.value.push({ role: 'ai', text: `Proposta criada: ${prop.title}. Revise em Sugestões.` })
  }, 700)
}
</script>

<template>
  <PdColecaoIA
    title="Stakeholders" icon="Users" code="stakeholder_get_v1"
    :count="confirmados.length" :suggestions="pendentes" :fields="campos" :messages="msgs" :sending="enviando"
    @accept="aceitar" @dismiss="descartar" @accept-all="aceitarTodas" @add="adicionarManual" @ask="perguntarIA"
  >
    <CoreStack gap="none">
      <PdListRow v-for="s in confirmados" :key="s.key" flat>
        <CoreStack gap="xs">
          <CoreCluster gap="xs">
            <CoreText variant="body" weight="medium" as="span">{{ s.nome }}</CoreText>
            <CoreBadge :tone="s.tone" size="xs">{{ s.envolvimento }}</CoreBadge>
            <CoreBadge :tone="s.via === 'ai' ? 'ai' : 'neutral'" size="xs">{{ s.via === 'ai' ? 'IA ✓' : 'humano' }}</CoreBadge>
          </CoreCluster>
          <CoreText v-if="s.detalhe" variant="caption" tone="subtle" as="span">{{ s.detalhe }}</CoreText>
        </CoreStack>
        <template #actions>
          <CoreButton variant="ghost" size="sm" icon-only="Trash2" aria-label="Remover" @click="confirmados = confirmados.filter(x => x.key !== s.key)" />
        </template>
      </PdListRow>
    </CoreStack>
  </PdColecaoIA>
</template>
