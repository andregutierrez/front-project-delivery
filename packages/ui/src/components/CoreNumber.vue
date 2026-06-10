<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  value: number
  format?: 'integer' | 'decimal' | 'currency' | 'percent' | 'compact'
  currency?: string
  fractionDigits?: number
  signDisplay?: 'auto' | 'always' | 'never'
}>(), {
  format: 'integer',
  currency: 'BRL',
  fractionDigits: 0,
  signDisplay: 'auto',
})

const formatted = computed(() => {
  const opts: Intl.NumberFormatOptions = { signDisplay: props.signDisplay }
  switch (props.format) {
    case 'decimal':
      opts.minimumFractionDigits = props.fractionDigits ?? 2
      opts.maximumFractionDigits = props.fractionDigits ?? 2
      break
    case 'currency':
      opts.style = 'currency'
      opts.currency = props.currency ?? 'BRL'
      break
    case 'percent':
      opts.style = 'percent'
      opts.minimumFractionDigits = props.fractionDigits ?? 0
      opts.maximumFractionDigits = props.fractionDigits ?? 0
      break
    case 'compact':
      opts.notation = 'compact'
      break
    default:
      opts.maximumFractionDigits = 0
  }
  return new Intl.NumberFormat('pt-BR', opts).format(props.value)
})
</script>

<template>
  <span class="font-mono tabular-nums">{{ formatted }}</span>
</template>
