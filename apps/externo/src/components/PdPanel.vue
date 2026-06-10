<script setup lang="ts">
import { CoreCard, CoreStack, CoreCluster, CoreIcon, CoreText } from '@andregutierrez/core-ui'

const props = withDefaults(defineProps<{
  icon?: string
  title?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>(), {
  padding: 'md',
})

const paddingClass: Record<string, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}
</script>

<template>
  <CoreCard padding="none">
    <CoreStack gap="none">
      <CoreCluster
        gap="xs"
        align="center"
        justify="between"
        class="px-3 py-2 border-b border-[var(--core-border-default,theme(colors.zinc.200))]"
      >
        <CoreCluster gap="xs" align="center">
          <CoreIcon v-if="icon" :name="icon" :size="15" />
          <CoreText variant="caption" weight="medium">{{ title }}</CoreText>
        </CoreCluster>
        <slot name="actions" />
      </CoreCluster>
      <div :class="paddingClass[props.padding]">
        <slot />
      </div>
    </CoreStack>
  </CoreCard>
</template>
