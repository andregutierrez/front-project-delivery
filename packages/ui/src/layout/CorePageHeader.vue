<script setup lang="ts">
import CoreStack from './CoreStack.vue'
import CoreCluster from './CoreCluster.vue'
import CoreText from '../components/CoreText.vue'

defineProps<{
  eyebrow?: string
  title?: string
  description?: string
}>()
</script>

<template>
  <CoreStack gap="md" class="px-6 pt-6">
    <CoreCluster justify="between" align="end" gap="md">
      <slot>
        <CoreStack gap="xs">
          <CoreText v-if="eyebrow" variant="overline" tone="subtle">{{ eyebrow }}</CoreText>
          <CoreText v-if="title" variant="h2" as="h1">{{ title }}</CoreText>
          <CoreText v-if="description" variant="body" tone="muted">{{ description }}</CoreText>
        </CoreStack>
      </slot>
      <span v-if="$slots.actions"><slot name="actions" /></span>
    </CoreCluster>
    <slot name="meta" />
  </CoreStack>
</template>
