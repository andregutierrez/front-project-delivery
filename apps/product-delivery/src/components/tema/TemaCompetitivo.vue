<script setup lang="ts">
import { ref } from 'vue'
import {
  CoreStack, CorePanel, CoreListRow, CoreCluster, CoreText, CoreBadge, CoreButton, CoreProgress,
  CoreIcon, useToast,
} from '@andregutierrez/core-ui'
import PdSubHead from '@/components/PdSubHead.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdConcorrenteDrawer from '@/components/PdConcorrenteDrawer.vue'
import { useTemaStore } from '@/store/tema'
import { useColecao } from '@/composables/useColecao'

const toast = useToast()
const tema = useTemaStore()
const col = useColecao('conc')

const concPanel = ref<{ open: (t?: 'chat' | 'form' | 'sug') => void } | null>(null)
const perfilIndex = ref<number | null>(null)
const perfilOpen = ref(false)

// linhas da matriz de trade-offs (ordem = S.conc)
const matriz = [
  { l: 'fila assíncrona', v: ['✓', '✓', '✗', '✗'] },
  { l: 'limite >25MB', v: ['✓', '✗', '✗', '✗'] },
  { l: 'notificação', v: ['parcial', '✓', '✗', '✗'] },
  { l: 'trilha de auditoria', v: ['✗', '✗', '✗', '✗'] },
]

function abrirPerfil(i: number) {
  perfilIndex.value = i
  perfilOpen.value = true
}
function aceitar() {
  tema.aceitarRelComp()
  toast.success('Relatório aceito — matriz e whitespaces liberados para a Síntese.')
}
</script>

<template>
  <CoreStack gap="md">
    <PdSubHead title="Mapeamento Competitivo" subtitle="Concorrentes e alternativas; trade-offs e whitespaces — web pública + intel humano." />

    <PdColecaoIA
      ref="concPanel"
      title="Concorrentes & alternativas" icon="Columns3" :count="tema.conc.length"
      :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
      :sending="col.sending.value" :info-description="col.info"
      @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
      @add="col.adicionar" @ask="col.perguntar"
    >
      <CoreListRow v-for="(c, i) in tema.conc" :key="c.n" flat clickable @click="abrirPerfil(i)">
        <CoreCluster gap="xs" align="center">
          <CoreText variant="body" weight="medium" as="span">{{ c.n }}</CoreText>
          <CoreText variant="caption" tone="muted" as="span">{{ c.pos }}</CoreText>
        </CoreCluster>
        <template #end>
          <CoreText variant="mono" tone="subtle" as="span">{{ c.preco }}</CoreText>
          <CoreIcon name="ChevronRight" :size="14" class="text-ink-4" />
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <CorePanel accent="ai" icon="Sparkles" title="Relatório da análise competitiva — retornado pelo agente" padding="md">
      <template #actions>
        <CoreBadge :tone="tema.relComp.aceito ? 'success' : 'ai'" size="xs">
          {{ tema.relComp.aceito ? 'aceito' : 'aguardando sua revisão' }}
        </CoreBadge>
      </template>
      <CoreStack gap="sm">
        <CoreText variant="caption" tone="default">
          <strong>Síntese do agente:</strong> nenhum player resolve falha silenciosa acima de 25MB.
          ReportFlow cobra 3× pelo enfileiramento; Exportly notifica bem mas trava em 25MB.
          <strong>Whitespace W1:</strong> confiabilidade &gt;25MB com notificação.
          <strong>W2:</strong> trilha de auditoria nativa do export.
        </CoreText>

        <template v-if="tema.relComp.aceito">
          <CoreText variant="overline" tone="subtle">Matriz de trade-offs (matriz-competitiva)</CoreText>
          <CoreCluster gap="none" align="center">
            <span class="w-40 shrink-0" />
            <CoreText v-for="c in tema.conc" :key="c.n" variant="mono" tone="subtle" as="span" class="flex-1 text-center">{{ c.n.split(' ')[0] }}</CoreText>
          </CoreCluster>
          <CoreCluster v-for="m in matriz" :key="m.l" gap="none" align="center" class="border-b border-line-2 py-1.5">
            <CoreText variant="caption" tone="muted" as="span" class="w-40 shrink-0">{{ m.l }}</CoreText>
            <CoreText v-for="(v, j) in m.v" :key="j" variant="mono" as="span" class="flex-1 text-center">{{ v }}</CoreText>
          </CoreCluster>
          <CoreCluster gap="sm" align="center">
            <CoreProgress class="flex-1" :value="78" tone="success" />
            <CoreText variant="mono" tone="subtle" as="span">aferir-clareza-competitiva: 78% — trade-offs nítidos · W1/W2 identificados</CoreText>
          </CoreCluster>
        </template>

        <CoreCluster v-else gap="sm" align="center">
          <CoreButton variant="primary" size="sm" @click="aceitar">Aceitar relatório</CoreButton>
          <CoreButton variant="ai-subtle" size="sm" @click="concPanel?.open('chat')">Pedir ajuste ao agente</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CorePanel>

    <PdConcorrenteDrawer v-model:open="perfilOpen" :index="perfilIndex" />
  </CoreStack>
</template>
