<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'neutral' | 'brand' | 'ai'

const props = withDefaults(defineProps<{
  points: number[]
  tone?: Tone
  width?: number | string
  height?: number
  area?: boolean
  dot?: boolean
  ariaLabel?: string
}>(), {
  tone: 'info',
  width: '100%',
  height: 28,
  area: true,
  dot: true,
})

const colorMap: Record<Tone, string> = {
  ok: 'var(--core-success-500)',
  warn: 'var(--core-warning-500)',
  danger: 'var(--core-danger-500)',
  info: 'var(--core-info-500)',
  neutral: 'var(--core-ink-3)',
  brand: 'var(--core-500)',
  ai: 'var(--core-ai-500)',
}

const stroke = computed(() => colorMap[props.tone])

const viewBox = computed(() => {
  const w = 100
  const h = props.height
  return `0 0 ${w} ${h}`
})

const path = computed(() => {
  const pts = props.points
  if (!pts.length) return { line: '', area: '', dotX: 0, dotY: props.height / 2 }
  const min = Math.min(...pts)
  const max = Math.max(...pts)
  const span = max - min || 1
  const w = 100
  const h = props.height
  const padY = 2
  const innerH = h - padY * 2
  const stepX = pts.length > 1 ? w / (pts.length - 1) : 0
  const coords = pts.map((v, i) => {
    const x = i * stepX
    const y = h - padY - ((v - min) / span) * innerH
    return { x, y }
  })
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(' ')
  const area = `${line} L ${coords[coords.length - 1]!.x.toFixed(2)} ${h} L 0 ${h} Z`
  const last = coords[coords.length - 1]!
  return { line, area, dotX: last.x, dotY: last.y }
})

const widthAttr = computed(() => typeof props.width === 'number' ? `${props.width}px` : props.width)
</script>

<template>
  <svg
    :viewBox="viewBox"
    preserveAspectRatio="none"
    :style="{ width: widthAttr, height: height + 'px', display: 'block' }"
    :aria-label="ariaLabel"
    :role="ariaLabel ? 'img' : undefined"
    :aria-hidden="ariaLabel ? undefined : true"
  >
    <path
      v-if="area"
      :d="path.area"
      :fill="stroke"
      fill-opacity="0.12"
    />
    <path
      :d="path.line"
      :stroke="stroke"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="none"
    />
    <circle
      v-if="dot && points.length"
      :cx="path.dotX"
      :cy="path.dotY"
      r="2.2"
      :fill="stroke"
    />
  </svg>
</template>
