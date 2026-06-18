<script setup lang="ts">
// PdPanel (externo) — superfície de painel com cabeçalho. Compõe CorePanel
// (sem HTML cru nem CSS custom), em conformidade com a regra lint:no-html.
import { CorePanel } from '@andregutierrez/core-ui'

const props = withDefaults(defineProps<{
  icon?: string
  title?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>(), {
  padding: 'md',
})

const corePadding = props.padding === 'lg' ? 'md' : props.padding
</script>

<template>
  <CorePanel :icon="icon" :title="title" :padding="corePadding">
    <template v-if="$slots.actions" #actions>
      <slot name="actions" />
    </template>
    <slot />
  </CorePanel>
</template>
