<script setup lang="ts">
defineProps<{
  label?: string
  hint?: string
  error?: string
  required?: boolean
  optional?: boolean
}>()
</script>

<template>
  <label class="block">
    <span v-if="label" class="block text-xs font-medium text-ink-2 mb-1">
      {{ label }}
      <span v-if="required" class="text-danger-500">*</span>
      <span v-if="optional" class="text-ink-4 font-normal ml-1">(opcional)</span>
    </span>
    <slot />
    <span v-if="error" class="block mt-1 text-2xs text-danger-700">{{ error }}</span>
    <span v-else-if="hint" class="block mt-1 text-2xs text-ink-3">{{ hint }}</span>
  </label>
</template>
