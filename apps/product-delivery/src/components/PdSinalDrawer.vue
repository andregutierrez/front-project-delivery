<script setup lang="ts">
/**
 * PdSinalDrawer — detalhe de um sinal do Radar.
 * Mostra dor destrinchada, pedido literal e evidência; e, conforme o estado:
 * candidato → Gate A (PdGateActions + Mesclar…); triado → Gate B (gauge de
 * maturidade + Promover); promovido → atalho para o tema.
 */
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreDrawer, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton, CoreProgress, useToast,
} from '@andregutierrez/core-ui'
import PdGateActions from './PdGateActions.vue'
import { useSinaisStore } from '@/store/sinais'
import type { SinalEstado } from '@/types'

const props = defineProps<{ code: string | null }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ mesclar: [code: string] }>()

const router = useRouter()
const toast = useToast()
const sinais = useSinaisStore()

const x = computed(() => (props.code ? sinais.sig(props.code) : undefined))
const motivo = ref('')
watch(open, o => { if (o) motivo.value = '' })

function decidir(acao: SinalEstado, m: string) {
  if (!x.value) return
  sinais.gateA(x.value.code, acao, m)
  toast.info(`${x.value.code} → ${acao}.`)
  open.value = false
}
function mesclar() {
  if (x.value) { open.value = false; emit('mesclar', x.value.code) }
}
function promover() {
  if (!x.value) return
  const code = x.value.code
  const tema = sinais.promover(code)
  toast.success(`${code} promovido — tema ${tema} instanciado.${code !== 'SIG-042' ? ' (protótipo acompanha o DOS-007)' : ''}`)
  open.value = false
}
function abrirTema() {
  open.value = false
  router.push(`/temas/${x.value?.tema ?? 'DOS-007'}`)
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="x?.code">
    <CoreStack v-if="x" gap="md">
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Dor destrinchada (RN-G8)</CoreText>
        <CoreText variant="body" tone="muted">{{ x.dor }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Pedido literal</CoreText>
        <CoreText variant="body" tone="muted" as="em">{{ x.pedido }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Evidência</CoreText>
        <CoreText variant="body" tone="muted">
          {{ x.occ }} ocorrência(s) · {{ x.origem }}<template v-if="x.dedup"> · ✦ dedup sugere mescla com {{ x.dedup }}</template>
        </CoreText>
      </CoreStack>

      <!-- candidato → Gate A -->
      <CoreStack v-if="x.estado === 'candidato'" gap="xs">
        <CoreText variant="overline" tone="subtle">Gate A — sua decisão (justificativa obrigatória)</CoreText>
        <PdGateActions
          v-model:motivo="motivo" :chips="[]"
          @decide="decidir" @mesclar="mesclar"
        />
      </CoreStack>

      <!-- triado → Gate B -->
      <CoreStack v-else-if="x.estado === 'triado'" gap="xs">
        <CoreText variant="overline" tone="subtle">Gate B — promoção</CoreText>
        <CoreCluster gap="xs" align="center">
          <CoreBadge tone="ai" size="xs">aferir-maturidade-de-sinal</CoreBadge>
          <CoreText variant="caption" tone="muted" as="span">reporta (não decide):</CoreText>
        </CoreCluster>
        <CoreProgress :value="x.mat ?? 0" :tone="(x.mat ?? 0) > 70 ? 'success' : 'brand'" />
        <CoreText variant="mono" tone="subtle" as="span">
          recorrência {{ (x.mat ?? 0) > 70 ? 'alta' : 'média' }} · {{ x.dim }}
        </CoreText>
        <CoreButton variant="primary" size="lg" icon-left="ArrowRight" block @click="promover">
          Promover — instancia o tema
        </CoreButton>
      </CoreStack>

      <!-- promovido → atalho -->
      <CoreStack v-else-if="x.estado === 'promovido'" gap="xs">
        <CoreText variant="overline" tone="subtle">Instância</CoreText>
        <CoreText variant="body" tone="muted">Tema <strong>{{ x.tema }}</strong> em investigação.</CoreText>
        <CoreButton variant="secondary" size="sm" @click="abrirTema">Abrir o tema →</CoreButton>
      </CoreStack>
    </CoreStack>
  </CoreDrawer>
</template>
