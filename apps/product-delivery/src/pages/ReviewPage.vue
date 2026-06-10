<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton, CoreCallout,
  CoreSegmented, CoreTextarea, CoreDrawer, CoreProgress, CoreGrid, useToast,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdGrow from '@/components/PdGrow.vue'
import { useFioStore } from '@/store/fio'
import type { Achado } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const fioStore = useFioStore()
const fio = fioStore.fio

// passe 1 derivado dos achados
const a1 = computed(() => fio.achados.find(a => a.code === 'A-1'))
const a2 = computed(() => fio.achados.find(a => a.code === 'A-2'))
const passe1 = computed(() => [
  { code: 'T-12', t: 'export-api: endpoint POST /exports', estado: 'Aprovado', tone: 'success' as const },
  { code: 'T-13', t: 'export-worker: processamento da fila', estado: a1.value?.estado === 'sanado' ? 'Aprovado' : 'Bloqueado', tone: a1.value?.estado === 'sanado' ? 'success' as const : 'danger' as const },
  { code: 'T-14', t: 'notify-svc: template de e-mail', estado: a2.value?.estado === 'sanado' ? 'Aprovado' : 'Mudanças', tone: a2.value?.estado === 'sanado' ? 'success' as const : 'warning' as const },
])

// correção
const corrOpen = ref(false)
const corrAchado = ref<Achado | null>(null)
const corrText = ref('')
function abrirCorrecao(a: Achado) { corrAchado.value = a; corrText.value = ''; corrOpen.value = true }
function aplicarCorrecao() {
  if (!corrAchado.value || corrText.value.trim().length < 5) return
  fioStore.corrigirAchado(corrAchado.value.code, corrText.value.trim())
  corrOpen.value = false
  toast.info(`${corrAchado.value.code} corrigido (autor-de-correção) — devolvido ao revisor.`)
}
function reconferir(a: Achado) {
  fioStore.reconferirAchado(a.code, true)
  toast.success(`${a.code} reconferido — sanado.`)
}
function rodarPasse2() {
  fioStore.rodarPasse2()
  toast.info('Passe 2 · delta montado — ff-export-p95 rodou: 1.4s ✓.')
}

// veredito
const veredito = ref<'aprovado' | 'ressalvas' | 'reprovado' | ''>('')
const racional = ref('')
const vereditoOpcoes = [
  { value: 'aprovado', label: 'Aprovado' },
  { value: 'ressalvas', label: 'Com ressalvas' },
  { value: 'reprovado', label: 'Reprovado' },
]
const vereditoReady = computed(() =>
  !!veredito.value && racional.value.trim().length >= 10 &&
  (veredito.value === 'reprovado' || fioStore.vereditoPronto))
function darVeredito() {
  if (!vereditoReady.value || !veredito.value) return
  fioStore.darVeredito(veredito.value)
  if (veredito.value === 'reprovado') toast.warning('Reprovado — delta volta ao ciclo apontar↔corrigir. Reprovar é resultado válido.')
  else toast.success('Veredito registrado — entrega revisada; /ciclo destravado.')
}

function sevTone(s: string) { return s === 'bloqueante' ? 'danger' : s === 'maior' ? 'warning' : 'neutral' }
</script>

<template>
  <PdPage>
    <PdPageHeader
      eyebrow="Tech Lead · F06 Code Review · padrão AI-first"
      :title="`Code Review · PR ${fio.prNumero}`"
      subtitle="Segunda passada independente; o revisor aponta, o autor corrige, o humano dá o veredito. Reprovar é resultado válido."
    />

    <CoreCallout v-if="!fio.prAberto" tone="warning" icon="TriangleAlert">
      <strong>Aguarda PR aberto.</strong> O review começa quando o /plano abre o PR do delta (F05).
    </CoreCallout>

    <CoreGrid :columns="'minmax(0,1fr) 300px'" gap="md">
      <CoreStack gap="md">
        <!-- passe 1 -->
        <CorePanel icon="GitPullRequest" title="Passe 1 · task por task" :count="passe1.length" code="review_pass_v1" padding="none">
          <CoreListRow v-for="t in passe1" :key="t.code" flat :accent="t.tone === 'danger' ? 'danger' : 'none'">
            <template #start><CoreText variant="mono" tone="subtle" as="span">{{ t.code }}</CoreText></template>
            <CoreText variant="body" weight="medium" as="span">{{ t.t }}</CoreText>
            <template #end><CoreBadge :tone="t.tone" size="xs">{{ t.estado }}</CoreBadge></template>
          </CoreListRow>
        </CorePanel>

        <!-- ledger de achados -->
        <CorePanel icon="Bug" title="Ledger de achados · agente revisor apontou 3" :count="fio.achados.length" code="ledger_de_achados" padding="none">
          <CoreListRow v-for="a in fio.achados" :key="a.code" flat :accent="a.sev === 'bloqueante' && a.estado !== 'sanado' ? 'danger' : 'none'">
            <template #start><CoreBadge :tone="sevTone(a.sev)" size="xs">{{ a.sev }}</CoreBadge></template>
            <CoreStack gap="none">
              <CoreText variant="body" weight="medium" as="span">{{ a.t }}</CoreText>
              <CoreCluster gap="xs" align="center">
                <CoreText variant="mono" tone="subtle" as="span">{{ a.frente }}</CoreText>
                <CoreBadge tone="ai" size="xs">revisor aponta</CoreBadge>
              </CoreCluster>
            </CoreStack>
            <template #end>
              <CoreButton v-if="a.estado === 'aberto'" variant="primary" size="sm" @click="abrirCorrecao(a)">Corrigir (autor)</CoreButton>
              <CoreButton v-else-if="a.estado === 'corrigido'" variant="ai" size="sm" @click="reconferir(a)">Reconferir (revisor)</CoreButton>
              <CoreBadge v-else tone="success" size="xs">sanado</CoreBadge>
            </template>
          </CoreListRow>
        </CorePanel>

        <!-- passe 2 -->
        <CorePanel icon="Layers" :title="fio.passe2 ? 'Passe 2 · delta montado' : 'Passe 2 · delta'" padding="md">
          <CoreStack gap="sm">
            <template v-if="fio.passe2">
              <CoreCluster gap="sm" align="center">
                <CoreText variant="mono" tone="subtle" as="span">ff-export-p95</CoreText>
                <PdGrow><CoreProgress :value="70" tone="success" /></PdGrow>
                <CoreBadge tone="success" size="xs">1.4s ✓</CoreBadge>
              </CoreCluster>
            </template>
            <template v-else>
              <CoreText variant="caption" tone="muted">O delta integrado só é revisado quando todas as tasks passam. Fitness ff-export-p95 roda aqui.</CoreText>
              <CoreButton variant="secondary" size="sm" :disabled="!fioStore.passe1Completo" @click="rodarPasse2">
                {{ fioStore.passe1Completo ? 'Rodar passe 2' : 'aguarda passe 1' }}
              </CoreButton>
            </template>
          </CoreStack>
        </CorePanel>
      </CoreStack>

      <!-- veredito + papéis -->
      <CoreStack gap="md">
        <CorePanel icon="Users" title="Papéis" padding="md">
          <CoreStack gap="xs">
            <CoreText variant="caption" tone="muted"><strong>Autora</strong> · Marina — construtora</CoreText>
            <CoreText variant="caption" tone="muted"><strong>Revisor</strong> · Pedro — validador</CoreText>
            <CoreCallout tone="warning">Quem aponta não corrige; quem corrige não se auto-revisa.</CoreCallout>
          </CoreStack>
        </CorePanel>

        <CorePanel accent="brand" icon="Flag" title="Veredito (humano · 3 valores)" padding="md">
          <CoreStack gap="sm">
            <template v-if="fio.veredito">
              <CoreBadge :tone="fio.veredito === 'reprovado' ? 'danger' : 'success'" size="sm">veredito: {{ fio.veredito }}</CoreBadge>
              <CoreButton v-if="fio.entregaRevisada" variant="primary" size="sm" block @click="router.push('/ciclo')">Abrir /ciclo →</CoreButton>
            </template>
            <template v-else>
              <CoreSegmented v-model="veredito" :options="vereditoOpcoes" tone="brand" />
              <CoreTextarea v-model="racional" :rows="2" placeholder="Racional (obrigatório)…" />
              <CoreButton variant="primary" size="lg" block :disabled="!vereditoReady" @click="darVeredito">Registrar veredito</CoreButton>
              <CoreText variant="mono" tone="subtle" as="span">
                {{ fioStore.achadosBloqueantesAbertos ? 'travado · ' + fioStore.achadosBloqueantesAbertos + ' bloqueante(s) aberto(s)' : 'pronto · sem bloqueantes' }}
              </CoreText>
            </template>
          </CoreStack>
        </CorePanel>
      </CoreStack>
    </CoreGrid>

    <!-- correção -->
    <CoreDrawer v-model="corrOpen" mode="overlay" side="right" size="md" :title="corrAchado ? `Corrigir ${corrAchado.code}` : 'Corrigir'">
      <CoreStack v-if="corrAchado" gap="md">
        <CoreText variant="body" weight="semibold" as="span">{{ corrAchado.t }}</CoreText>
        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">Correção da causa (autor-de-correção)</CoreText>
          <CoreTextarea v-model="corrText" :rows="3" placeholder="O que foi corrigido…" />
        </CoreStack>
        <CoreText variant="mono" tone="subtle" as="span">o autor corrige e devolve ao revisor — não se auto-revisa</CoreText>
        <CoreCluster gap="sm">
          <CoreButton variant="primary" :disabled="corrText.trim().length < 5" @click="aplicarCorrecao">Aplicar correção</CoreButton>
          <CoreButton variant="ghost" @click="corrOpen = false">Cancelar</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CoreDrawer>
  </PdPage>
</template>
