<script setup lang="ts">
import { CoreCard, CoreStack, CoreCluster, CoreIcon, CoreText, CoreBadge } from '@andregutierrez/core-ui'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  icon?: string
  title?: string
  count?: number
  code?: string
  accent?: 'default' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>(), { padding: 'md' })

const paddingClass: Record<string, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}
</script>

<template>
  <div v-bind="$attrs">
    <CoreCard padding="none" :border-tone="accent">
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
            <CoreBadge v-if="count !== undefined" tone="neutral" size="xs">{{ count }}</CoreBadge>
            <CoreBadge v-if="code" tone="neutral" size="xs">{{ code }}</CoreBadge>
          </CoreCluster>
          <slot name="actions" />
        </CoreCluster>
        <div :class="paddingClass[props.padding]">
          <slot />
        </div>
      </CoreStack>
    </CoreCard>
  </div>
</template>
