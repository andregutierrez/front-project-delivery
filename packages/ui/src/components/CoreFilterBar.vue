<script setup lang="ts">
import CoreCluster from '../layout/CoreCluster.vue'
import CoreChip from './CoreChip.vue'
import CoreSearchInput from './CoreSearchInput.vue'
import CoreButton from './CoreButton.vue'

defineProps<{
  query?: string
  filters?: { id: string; label: string; tone?: 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' }[]
}>()

const emit = defineEmits<{
  'update:query': [v: string]
  'remove-filter': [id: string]
  'add-filter': []
  'clear-all': []
}>()
</script>

<template>
  <CoreCluster gap="sm" align="center" wrap>
    <span class="flex-1 min-w-[200px] max-w-md">
      <CoreSearchInput :model-value="query ?? ''" size="sm" placeholder="Buscar..." @update:model-value="emit('update:query', $event)" />
    </span>
    <CoreCluster gap="xs">
      <CoreChip
        v-for="f in filters ?? []"
        :key="f.id"
        :tone="f.tone ?? 'neutral'"
        size="sm"
        removable
        @remove="emit('remove-filter', f.id)"
      >{{ f.label }}</CoreChip>
      <CoreButton variant="ghost" size="sm" icon-left="Plus" @click="emit('add-filter')">Filtro</CoreButton>
      <CoreButton v-if="(filters ?? []).length" variant="ghost" size="sm" @click="emit('clear-all')">Limpar</CoreButton>
    </CoreCluster>
  </CoreCluster>
</template>
