<script setup lang="ts">
import {
  CoreStack, CorePanel, CoreListRow, CoreCluster, CoreText, CoreBadge, CoreButton, useToast,
} from '@andregutierrez/core-ui'
import PdSubHead from '@/components/PdSubHead.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import { useTemaStore } from '@/store/tema'
import { useColecao } from '@/composables/useColecao'

const toast = useToast()
const tema = useTemaStore()
const col = useColecao('material')

const jornada = [
  { n: '1', t: 'Seleciona período e filtros no painel', atrito: '' },
  { n: '2', t: 'Dispara “Exportar” e fecha a aba', atrito: 'sem feedback de progresso' },
  { n: '3', t: 'Job >5MB sofre timeout na fila', atrito: 'falha silenciosa' },
  { n: '4', t: 'Percebe horas depois que não chegou', atrito: 'descoberta tardia' },
]

function confTone(c: string) {
  return c === 'Alta' ? 'success' : c === 'Média' ? 'info' : 'warning'
}
function confirmar() {
  tema.confirmarImersao()
  toast.success('Dossiê validado — Imersão 100%.')
}
</script>

<template>
  <CoreStack gap="md">
    <PdSubHead title="Imersão" subtitle="Conhecimento que já existe — cada item com origem e confiança. Voz interna = fonte frágil; vira premissa, não verdade." />

    <PdColecaoIA
      title="Material-fonte" icon="BookOpen" :count="tema.materiais.length"
      :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
      :sending="col.sending.value" :info-description="col.info"
      @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
      @add="col.adicionar" @ask="col.perguntar"
    >
      <CoreListRow v-for="(m, i) in tema.materiais" :key="i" flat>
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ m.o }}</CoreText>
            <CoreBadge :tone="confTone(m.conf)" size="xs">conf. {{ m.conf }}</CoreBadge>
          </CoreCluster>
          <CoreText variant="caption" tone="muted" as="span">{{ m.c }}</CoreText>
        </CoreStack>
        <template #end>
          <CoreBadge v-if="m.conf === 'Baixa'" tone="warning" size="xs">fonte frágil</CoreBadge>
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <CorePanel icon="Route" title="Jornada as-is" :count="4" padding="none">
      <CoreListRow v-for="j in jornada" :key="j.n" flat>
        <template #start><CoreText variant="mono" tone="subtle" as="span">{{ j.n }}</CoreText></template>
        <CoreText variant="body" weight="medium" as="span">{{ j.t }}</CoreText>
        <template #end>
          <CoreBadge v-if="j.atrito" tone="danger" size="xs">⚠ {{ j.atrito }}</CoreBadge>
        </template>
      </CoreListRow>
    </CorePanel>

    <CorePanel accent="brand" icon="Flag" title="Gate da Imersão · HITL" padding="md">
      <CoreCluster gap="sm" align="center">
        <CoreText variant="caption" tone="muted">O dossiê explica domínio, atores e jornada sem hesitação?</CoreText>
        <span class="flex-1" />
        <CoreBadge v-if="tema.imersaoOk" tone="success" size="sm">dossiê validado</CoreBadge>
        <CoreButton v-else variant="primary" size="sm" @click="confirmar">Confirmar que reflete a realidade</CoreButton>
      </CoreCluster>
    </CorePanel>
  </CoreStack>
</template>
