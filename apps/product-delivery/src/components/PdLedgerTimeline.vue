<script setup lang="ts">
/** PdLedgerTimeline — ledger imutável (CoreTimeline). Só cresce; decisões registradas. */
import { computed } from 'vue'
import { CorePanel, CoreTimeline, type TimelineEvent } from '@andregutierrez/core-ui'
import type { LedgerEntry } from '@/store/fio'

const props = withDefaults(defineProps<{
  title: string
  entries: LedgerEntry[]
  code?: string
  icon?: string
}>(), { icon: 'ScrollText' })

const events = computed<TimelineEvent[]>(() =>
  props.entries.map(e => ({
    key: e.code,
    tone: e.tone === 'ok' ? 'success' : 'neutral',
    icon: e.tone === 'ok' ? 'Check' : 'Circle',
    title: e.title,
    sub: `${e.code} · ${e.who} · ${e.date}`,
  })),
)
</script>

<template>
  <CorePanel :icon="icon" :title="title" :count="entries.length" :code="code" padding="md">
    <CoreTimeline :events="events" />
  </CorePanel>
</template>
