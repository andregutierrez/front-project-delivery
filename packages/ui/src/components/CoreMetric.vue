<script setup lang="ts">
import { computed } from 'vue'
import CoreIcon from './CoreIcon.vue'

const props = withDefaults(defineProps<{
  label: string
  value: string | number
  suffix?: string
  trend?: 'up' | 'down' | 'flat'
  trendValue?: string
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'ai' | 'brand' | 'info'
  size?: 'sm' | 'md' | 'lg'
}>(), {
  tone: 'default',
  size: 'md',
})

const trendIcon = computed(() => {
  if (props.trend === 'up') return 'TrendingUp'
  if (props.trend === 'down') return 'TrendingDown'
  return 'Minus'
})

const trendClass = computed(() => {
  if (props.trend === 'up') return 'text-success-700'
  if (props.trend === 'down') return 'text-danger-700'
  return 'text-ink-3'
})

const valueClass = computed(() => {
  const base = props.size === 'sm' ? 'text-xl' : props.size === 'lg' ? 'text-3xl' : 'text-2xl'
  const colorMap = {
    default: 'text-ink',
    success: 'text-success-700',
    warning: 'text-warning-700',
    danger: 'text-danger-700',
    ai: 'text-ai-700',
    brand: 'text-brand-700',
    info: 'text-info-700',
  }
  return [base, colorMap[props.tone], 'font-semibold tracking-tight leading-none']
})
</script>

<template>
  <div class="flex flex-col gap-1">
    <span class="core-eyebrow">{{ label }}</span>
    <div class="flex items-baseline gap-1">
      <span :class="valueClass">{{ value }}</span>
      <span v-if="suffix" class="text-xs text-ink-3 font-medium">{{ suffix }}</span>
    </div>
    <span v-if="trend" :class="['inline-flex items-center gap-1 text-2xs font-mono mt-0.5', trendClass]">
      <CoreIcon :name="trendIcon" :size="11" />
      <span>{{ trendValue }}</span>
    </span>
  </div>
</template>
