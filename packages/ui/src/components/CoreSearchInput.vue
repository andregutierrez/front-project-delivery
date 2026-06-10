<script setup lang="ts">
import CoreInput from './CoreInput.vue'

withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  shortcut?: string
}>(), {
  placeholder: 'Buscar...',
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [v: string]
  enter: [e: KeyboardEvent]
}>()
</script>

<template>
  <CoreInput
    :model-value="modelValue ?? ''"
    :placeholder="placeholder"
    :size="size"
    icon-left="Search"
    type="search"
    :suffix="shortcut"
    @update:model-value="emit('update:modelValue', String($event))"
    @enter="emit('enter', $event)"
  />
</template>
