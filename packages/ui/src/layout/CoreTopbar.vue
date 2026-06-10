<script setup lang="ts">
import CoreCluster from './CoreCluster.vue'
</script>

<template>
  <CoreCluster justify="between" align="center" class="h-full px-4">
    <CoreCluster gap="md" align="center">
      <slot name="left" />
    </CoreCluster>
    <CoreCluster v-if="$slots.center" gap="md" align="center">
      <slot name="center" />
    </CoreCluster>
    <CoreCluster gap="sm" align="center">
      <slot name="right" />
    </CoreCluster>
  </CoreCluster>
</template>
