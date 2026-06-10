<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  value: string | Date
  format?: 'date' | 'datetime' | 'time' | 'relative' | 'long'
}>(), {
  format: 'date',
})

const d = computed(() => typeof props.value === 'string' ? new Date(props.value) : props.value)

const display = computed(() => {
  const date = d.value
  if (Number.isNaN(date.getTime())) return '—'
  const now = new Date()
  if (props.format === 'relative') {
    const diff = (now.getTime() - date.getTime()) / 1000
    if (Math.abs(diff) < 60) return 'agora'
    if (Math.abs(diff) < 3600) return Math.round(diff / 60) + 'min'
    if (Math.abs(diff) < 86400) return Math.round(diff / 3600) + 'h'
    if (Math.abs(diff) < 86400 * 7) return Math.round(diff / 86400) + 'd'
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(date)
  }
  if (props.format === 'datetime') {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)
  }
  if (props.format === 'time') {
    return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date)
  }
  if (props.format === 'long') {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(date)
  }
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
})
</script>

<template>
  <time :datetime="d.toISOString()" class="font-mono tabular-nums">{{ display }}</time>
</template>
