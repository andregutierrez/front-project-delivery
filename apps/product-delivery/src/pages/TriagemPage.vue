<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import {
  CorePanel, CoreListRow, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton,
  CoreProgress, CoreSparkline, CoreCallout, CoreGrid, CoreMetaPill, useToast,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdGateActions from '@/components/PdGateActions.vue'
import PdMesclaDialog from '@/components/PdMesclaDialog.vue'
import PdPanelFooter from '@/components/PdPanelFooter.vue'
import PdGrow from '@/components/PdGrow.vue'
import { useSinaisStore } from '@/store/sinais'
import { useRodadaStore } from '@/store/rodada'
import { estadoTone, origemTone } from '@/labels'
import type { SinalEstado } from '@/types'

const toast = useToast()
const sinais = useSinaisStore()
const rodada = useRodadaStore()

const motivo = ref('')
const mesclaOpen = ref(false)

const atual = computed(() => (rodada.atual ? sinais.sig(rodada.atual) : undefined))
const progresso = computed(() =>
  rodada.rodada ? Math.round((rodada.rodada.dec.length / rodada.rodada.fila.length) * 100) : 0,
)
const maturidade = computed(() => {
  const x = atual.value
  if (!x) return 0
  return Math.min(95, 20 + x.occ * 9 + (x.trend || []).reduce((a, b) => a + b, 0) * 6)
})

const contadores = computed(() => {
  const r = rodada.rodada
  if (!r) return []
  const ordem: SinalEstado[] = ['triado', 'mesclado', 'parqueado', 'descartado']
  return ordem
    .map(a => ({ acao: a, n: r.dec.filter(d => d.acao === a).length }))
    .filter(c => c.n > 0)
})

function iniciar() {
  rodada.iniciar(sinais.candidatos)
}
function decide(acao: SinalEstado) {
  if (acao !== 'triado' && !motivo.value.trim()) {
    toast.warning('⚠ Justificativa obrigatória.')
    return
  }
  rodada.registrarDecisao(acao, motivo.value.trim() || undefined)
  motivo.value = ''
}
function mesclar() {
  mesclaOpen.value = true
}
function confirmarMescla(code: string, alvoCode: string, m: string) {
  sinais.doMescla(code, alvoCode, m)
  motivo.value = ''
}
function pular() {
  rodada.pular()
  motivo.value = ''
}
function desfazer() {
  const code = rodada.desfazer()
  if (code) toast.info(`Decisão desfeita — ${code} voltou à fila.`)
}
function encerrar() {
  rodada.encerrar()
  toast.success('Ata registrada (registro-de-triagem).')
}

function onKey(e: KeyboardEvent) {
  if (!rodada.rodada || rodada.concluida) return
  if ((e.target as HTMLElement)?.tagName === 'TEXTAREA') return
  const k = e.key.toLowerCase()
  if (k === 't') decide('triado')
  else if (k === 'd') decide('descartado')
  else if (k === 'p') decide('parqueado')
  else if (k === 'm') mesclar()
}
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <PdPage>
    <!-- 1 · sem sessão -->
    <template v-if="!rodada.rodada">
      <PdPageHeader eyebrow="Gate A · por agenda" title="Rodada de triagem" />
      <CoreCallout tone="info">
        <template v-if="sinais.candidatos.length">
          Há <strong>{{ sinais.candidatos.length }}</strong> candidato(s) preparados pelo curador.
          <CoreButton variant="primary" size="sm" @click="iniciar">Iniciar rodada</CoreButton>
        </template>
        <template v-else>
          O backlog está sem candidatos — o scanner segue em cadência.
        </template>
      </CoreCallout>

      <CorePanel v-if="rodada.atas.length" icon="ScrollText" :title="`Última ata · ${rodada.atas[0]!.q}`" padding="none">
        <CoreListRow v-for="(d, i) in rodada.atas[0]!.itens" :key="i" flat>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ d.code }} → {{ d.acao }}</CoreText>
            <CoreText v-if="d.m" variant="caption" tone="muted" as="span">motivo: {{ d.m }}</CoreText>
          </CoreStack>
          <template #end><CoreBadge :tone="estadoTone[d.acao as SinalEstado] ?? 'neutral'" size="xs">{{ d.acao }}</CoreBadge></template>
        </CoreListRow>
      </CorePanel>
    </template>

    <!-- 3 · rodada concluída → ATA -->
    <template v-else-if="rodada.concluida">
      <PdPageHeader
        eyebrow="Gate A · rodada concluída" title="Ata da rodada"
        subtitle="A ata se materializa do ritual — nenhum formulário extra."
      />
      <CorePanel :icon="'ScrollText'" :title="`registro-de-triagem · ${new Date().toLocaleDateString('pt-BR')}`" padding="none">
        <template #actions>
          <CoreBadge v-for="c in contadores" :key="c.acao" :tone="estadoTone[c.acao] ?? 'neutral'" size="xs">{{ c.n }} {{ c.acao }}</CoreBadge>
        </template>
        <CoreListRow v-for="(d, i) in rodada.rodada.dec" :key="i" flat>
          <template #start><CoreText variant="mono" tone="subtle" as="span">{{ d.code }}</CoreText></template>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ sinais.sig(d.code)?.t }}</CoreText>
            <CoreText v-if="d.m" variant="caption" tone="muted" as="span">motivo: {{ d.m }}</CoreText>
          </CoreStack>
          <template #end><CoreBadge :tone="estadoTone[d.acao as SinalEstado] ?? 'neutral'" size="xs">{{ d.acao }}</CoreBadge></template>
        </CoreListRow>
        <PdPanelFooter>
          <CoreButton v-if="rodada.rodada.dec.length" variant="ghost" size="sm" @click="desfazer">↶ Desfazer última</CoreButton>
          <PdGrow />
          <CoreButton variant="primary" size="lg" icon-left="Check" @click="encerrar">Encerrar e registrar ata</CoreButton>
        </PdPanelFooter>
      </CorePanel>
    </template>

    <!-- 2 · em sessão -->
    <template v-else>
      <PdPageHeader eyebrow="Gate A · em sessão" title="Rodada de triagem" />
      <CoreCluster gap="sm" align="center">
        <PdGrow><CoreProgress :value="progresso" tone="brand" /></PdGrow>
        <CoreText variant="mono" tone="subtle" as="span">
          {{ rodada.rodada.dec.length }} decidido(s) · {{ rodada.restantes }} restante(s)
        </CoreText>
      </CoreCluster>

      <CoreGrid :columns="'250px minmax(0,1fr)'" gap="md">
        <!-- fila -->
        <CorePanel icon="ListOrdered" title="Fila" :count="rodada.restantes" padding="none">
          <CoreListRow
            v-for="(c, i) in rodada.rodada.fila" :key="c" flat
            :accent="i === rodada.rodada.i ? 'accent' : 'none'"
            :tone="rodada.rodada.dec.find(d => d.code === c) ? 'muted' : (i === rodada.rodada.i ? 'highlight' : 'default')"
          >
            <CoreStack gap="none">
              <CoreText variant="mono" tone="subtle" as="span">{{ c }}</CoreText>
              <CoreText variant="caption" tone="muted" as="span">{{ sinais.sig(c)?.t }}</CoreText>
            </CoreStack>
            <template #end>
              <CoreBadge v-if="rodada.rodada.dec.find(d => d.code === c)" :tone="estadoTone[rodada.rodada.dec.find(d => d.code === c)!.acao as SinalEstado] ?? 'neutral'" size="xs">
                {{ rodada.rodada.dec.find(d => d.code === c)!.acao }}
              </CoreBadge>
              <CoreBadge v-else-if="i === rodada.rodada.i" tone="brand" size="xs">agora</CoreBadge>
            </template>
          </CoreListRow>
          <PdPanelFooter>
            <PdGrow>
              <CoreStack gap="xs">
                <CoreButton v-if="rodada.rodada.dec.length" variant="subtle" size="sm" block @click="desfazer">↶ Desfazer última</CoreButton>
                <CoreButton variant="ghost" size="sm" block @click="rodada.abandonar">Abandonar sessão</CoreButton>
              </CoreStack>
            </PdGrow>
          </PdPanelFooter>
        </CorePanel>

        <!-- card do candidato -->
        <CorePanel v-if="atual" accent="brand" padding="md">
          <template #actions>
            <CoreText variant="mono" tone="subtle" as="span">{{ rodada.rodada.i + 1 }}/{{ rodada.rodada.fila.length }}</CoreText>
          </template>
          <CoreStack gap="md">
            <CoreCluster gap="sm" align="center">
              <CoreText variant="mono" tone="subtle" as="span">{{ atual.code }}</CoreText>
              <CoreText variant="body" weight="semibold" as="span">{{ atual.t }}</CoreText>
              <PdGrow />
              <CoreBadge :tone="origemTone(atual.origem)" size="xs">{{ atual.origem }}</CoreBadge>
            </CoreCluster>

            <CoreGrid :columns="2" gap="md">
              <CoreStack gap="xs">
                <CoreText variant="overline" tone="subtle">Dor destrinchada (RN-G8)</CoreText>
                <CoreText variant="caption" tone="default">{{ atual.dor }}</CoreText>
              </CoreStack>
              <CoreStack gap="xs">
                <CoreText variant="overline" tone="subtle">Pedido literal (preservado)</CoreText>
                <CoreText variant="caption" tone="muted" as="em">{{ atual.pedido }}</CoreText>
              </CoreStack>
            </CoreGrid>

            <CoreStack gap="xs">
              <CoreText variant="overline" tone="subtle">Evidência · fonte anexada</CoreText>
              <template v-if="atual.ev?.length">
                <CoreCluster v-for="(e, i) in atual.ev" :key="i" gap="sm" align="baseline">
                  <CoreText variant="mono" tone="subtle" as="span">{{ e.f }}</CoreText>
                  <CoreText variant="caption" tone="default" as="em">{{ e.t }}</CoreText>
                </CoreCluster>
              </template>
              <CoreText v-else variant="caption" tone="muted" as="span">— sem trechos anexados</CoreText>
            </CoreStack>

            <CoreCluster gap="lg" align="end">
              <CoreStack gap="xs">
                <CoreText variant="overline" tone="subtle">Recorrência · 4 semanas</CoreText>
                <CoreSparkline :points="atual.trend ?? [0, 0, 0, 1]" tone="brand" :width="120" :height="24" />
              </CoreStack>
              <PdGrow>
                <CoreStack gap="xs">
                  <CoreText variant="overline" tone="subtle">aferir-maturidade-de-sinal · reporta, não decide</CoreText>
                  <CoreProgress :value="maturidade" tone="brand" />
                </CoreStack>
              </PdGrow>
              <CoreMetaPill label="Ocorrências" :value="String(atual.occ)" />
            </CoreCluster>

            <CoreCallout tone="ai">
              <strong>Curador propõe: {{ atual.recom?.a ?? '—' }}.</strong>
              {{ atual.recom?.m }} — a decisão é sua.
            </CoreCallout>

            <CoreCluster v-if="atual.dedup" gap="sm" align="center">
              <CoreBadge tone="ai" size="sm">✦ possível duplicata de {{ atual.dedup }} · {{ atual.sim ?? 70 }}% similar</CoreBadge>
              <CoreButton variant="ai-subtle" size="sm" @click="mesclar">Comparar lado a lado</CoreButton>
            </CoreCluster>

            <PdGateActions
              v-model:motivo="motivo" pular keyboard-hints
              @decide="decide" @mesclar="mesclar" @pular="pular"
            />
          </CoreStack>
        </CorePanel>
      </CoreGrid>
    </template>

    <PdMesclaDialog v-model:open="mesclaOpen" :code="rodada.atual" @confirm="confirmarMescla" />
  </PdPage>
</template>
