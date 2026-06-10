<script setup lang="ts">
import { computed } from 'vue'
import CoreText from './CoreText.vue'
import CoreCluster from '../layout/CoreCluster.vue'

type ZoneToken = 'info' | 'ok' | 'warn' | 'danger'

export interface CapacityZone {
  /** Início da zona em %. */
  from: number
  /** Fim da zona em %. */
  to: number
  /** Token semântico de cor. */
  token: ZoneToken
  /** Label opcional para a legenda. */
  label?: string
}

const DEFAULT_ZONES: CapacityZone[] = [
  { from: 0, to: 70, token: 'info', label: 'saudável' },
  { from: 70, to: 95, token: 'ok', label: 'ideal' },
  { from: 95, to: 100, token: 'warn', label: 'limite' },
  { from: 100, to: 150, token: 'danger', label: 'estourou' },
]

const props = withDefaults(defineProps<{
  used: number
  available: number
  label?: string
  /** Unidade exibida ao lado dos valores. Default 'h'. */
  unit?: string
  /** Valor de preview (ex.: durante drag). Render como overlay tracejado. */
  previewValue?: number
  /** Marcador vertical de zona ideal em %. Default 85. Use 0 para esconder. */
  idealAt?: number
  /** Mostrar legenda de zonas abaixo da barra. Default true. */
  showLegend?: boolean
  /** Customização de zonas. */
  zones?: CapacityZone[]
}>(), {
  unit: 'h',
  idealAt: 85,
  showLegend: true,
})

const zones = computed(() => props.zones ?? DEFAULT_ZONES)
const pct = computed(() => clamp((props.used / props.available) * 100, 0, 150))
const previewPct = computed(() =>
  props.previewValue != null
    ? clamp((props.previewValue / props.available) * 100, 0, 150)
    : null,
)

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function findZone(percentage: number): CapacityZone {
  return zones.value.find(z => percentage >= z.from && percentage < z.to)
    ?? zones.value[zones.value.length - 1]!
}

const currentZone = computed(() => findZone(pct.value))
const previewZone = computed(() => (previewPct.value != null ? findZone(previewPct.value) : null))

function bgClass(token: ZoneToken): string {
  switch (token) {
    case 'info': return 'bg-capacity-info'
    case 'ok': return 'bg-capacity-ok'
    case 'warn': return 'bg-capacity-warn'
    case 'danger': return 'bg-capacity-danger'
  }
}

function textClass(token: ZoneToken): string {
  switch (token) {
    case 'info': return 'text-capacity-info'
    case 'ok': return 'text-capacity-ok'
    case 'warn': return 'text-capacity-warn'
    case 'danger': return 'text-capacity-danger'
  }
}

const currentFillClass = computed(() => bgClass(currentZone.value.token))
const currentPctClass = computed(() => textClass(currentZone.value.token))
const previewFillClass = computed(() => previewZone.value ? bgClass(previewZone.value.token) : '')

// Largura visual: limita a 100% no container (overflow visual via cor danger é o sinal).
const barWidthPct = computed(() => Math.min(100, pct.value))
const previewWidthPct = computed(() =>
  previewPct.value != null ? Math.min(100, previewPct.value) : 0,
)

const showIdealMarker = computed(() => props.idealAt != null && props.idealAt > 0 && props.idealAt < 100)
</script>

<template>
  <div class="w-full">
    <CoreCluster justify="between" gap="xs" align="baseline">
      <CoreText v-if="label" variant="caption" tone="subtle">{{ label }}</CoreText>
      <span class="font-mono text-xs flex items-baseline gap-2">
        <span v-if="previewValue != null && previewZone" :class="['text-2xs', textClass(previewZone.token)]">
          preview: {{ Math.round(previewValue) }}{{ unit }} →
        </span>
        <CoreText variant="caption" weight="semibold">{{ Math.round(used) }}{{ unit }} / {{ Math.round(available) }}{{ unit }}</CoreText>
        <span :class="currentPctClass">({{ Math.round(pct) }}%)</span>
      </span>
    </CoreCluster>

    <div class="relative mt-1 h-2 rounded-full bg-line-2 overflow-hidden" role="progressbar" :aria-valuenow="used" :aria-valuemax="available">
      <span
        v-if="previewPct != null && previewPct > pct"
        :class="['absolute inset-y-0 left-0 rounded-full opacity-50', previewFillClass]"
        :style="{ width: previewWidthPct + '%', transition: 'width 200ms ease' }"
      />
      <span
        :class="['absolute inset-y-0 left-0 rounded-full', currentFillClass]"
        :style="{ width: barWidthPct + '%', transition: 'width 300ms ease, background-color 200ms ease' }"
      />
      <span
        v-if="showIdealMarker"
        class="absolute top-0 bottom-0 w-px bg-ink/40"
        :style="{ left: idealAt + '%' }"
        :aria-label="`Zona ideal em ${idealAt}%`"
      />
    </div>

    <span
      v-if="showIdealMarker"
      class="block relative h-0 mt-0.5"
      aria-hidden="true"
    >
      <span
        class="absolute text-2xs text-ink-3 font-mono whitespace-nowrap"
        :style="{ left: 'calc(' + idealAt + '% - 22px)' }"
      >ideal {{ idealAt }}%</span>
    </span>

    <CoreCluster v-if="showLegend" gap="xs" class="mt-3 text-2xs text-ink-3 font-mono">
      <span v-for="z in zones" :key="z.token" class="inline-flex items-center gap-1">
        <span :class="['inline-block w-2 h-2 rounded-sm', bgClass(z.token)]" />
        <span>{{ z.from }}–{{ z.to >= 100 ? '+' : z.to }}{{ z.to < 100 ? '%' : '' }} {{ z.label }}</span>
      </span>
    </CoreCluster>
  </div>
</template>
