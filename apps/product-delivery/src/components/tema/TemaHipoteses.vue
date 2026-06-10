<script setup lang="ts">
import { ref } from 'vue'
import {
  CoreStack, CoreListRow, CoreCluster, CoreText, CoreBadge, CoreButton, CoreCallout,
} from '@andregutierrez/core-ui'
import PdSubHead from '@/components/PdSubHead.vue'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdGauge from '@/components/PdGauge.vue'
import PdResultadoDrawer from '@/components/PdResultadoDrawer.vue'
import { useTemaStore } from '@/store/tema'
import { useColecao } from '@/composables/useColecao'

const tema = useTemaStore()
const col = useColecao('hips')

const resIndex = ref<number | null>(null)
const resOpen = ref(false)

function abrirResultado(i: number) {
  resIndex.value = i
  resOpen.value = true
}
function stTone(st: string) {
  return st === 'fortalecida' ? 'success' : st === 'refutada' ? 'danger' : st === 'enfraquecida' ? 'warning' : 'info'
}
function confTone(conf: number) {
  return conf > 60 ? 'success' : conf > 30 ? 'brand' : 'neutral'
}
</script>

<template>
  <!-- rota curta: hipóteses puladas -->
  <CoreStack v-if="tema.rotaCurta === true" gap="md">
    <PdSubHead title="Hipóteses & Validação" />
    <CoreCallout tone="ai">
      <strong>Puladas pela rota curta (HITL).</strong> O handoff declarará: hipóteses não exploradas — risco assumido.
      <CoreButton variant="secondary" size="sm" @click="tema.reabrirRotaCompleta">Reabrir rota completa</CoreButton>
    </CoreCallout>
  </CoreStack>

  <!-- rota completa -->
  <CoreStack v-else gap="md">
    <PdSubHead title="Hipóteses & Validação" subtitle="≥3 alternativas viáveis; experimentos movem a confiança — para cima ou para baixo." />

    <PdColecaoIA
      title="Leque de alternativas" icon="Lightbulb" :count="tema.hips.length"
      :suggestions="col.suggestions.value" :fields="col.fields" :messages="col.messages.value"
      :sending="col.sending.value" :info-description="col.info"
      @accept="col.aceitar" @dismiss="col.descartar" @accept-all="col.aceitarTodas"
      @add="col.adicionar" @ask="col.perguntar"
    >
      <CoreListRow v-for="(h, i) in tema.hips" :key="i" flat>
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="body" weight="medium" as="span">{{ h.h }}</CoreText>
            <CoreBadge :tone="stTone(h.st)" size="xs">{{ h.st }}</CoreBadge>
          </CoreCluster>
          <CoreText variant="mono" tone="subtle" as="span">experimento: {{ h.exp }}</CoreText>
        </CoreStack>
        <template #end>
          <PdGauge :value="h.conf" :tone="confTone(h.conf)" />
          <CoreText variant="mono" weight="semibold" as="span">{{ h.conf }}</CoreText>
          <CoreButton variant="secondary" size="sm" @click="abrirResultado(i)">+ resultado</CoreButton>
        </template>
      </CoreListRow>
    </PdColecaoIA>

    <CoreCallout tone="info">
      <strong>aferir-evidencia-de-validacao:</strong> H1 com evidência suficiente; refutar dispara o loop para Hipóteses/Síntese.
    </CoreCallout>

    <PdResultadoDrawer v-model:open="resOpen" :index="resIndex" />
  </CoreStack>
</template>
