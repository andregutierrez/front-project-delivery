<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import CoreChatMessage, { type ChatRole } from './CoreChatMessage.vue'
import CoreEmpty from './CoreEmpty.vue'

export interface ChatMessageItem {
  id: string
  role: ChatRole
  content: string
  timestamp?: string | Date
  authorLabel?: string
  pending?: boolean
}

const props = withDefaults(defineProps<{
  messages: ChatMessageItem[]
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: string
  autoScroll?: boolean
}>(), {
  autoScroll: true,
  emptyTitle: 'Comece a conversa',
  emptyDescription: 'Pergunte qualquer coisa sobre o trabalho aberto.',
  emptyIcon: 'MessageSquare',
})

const scrollRef = ref<HTMLElement | null>(null)

function scrollToBottom() {
  const el = scrollRef.value
  if (!el) return
  el.scrollTop = el.scrollHeight
}

watch(() => props.messages.length, async () => {
  if (!props.autoScroll) return
  await nextTick()
  scrollToBottom()
})

watch(() => props.messages.at(-1)?.content, async () => {
  if (!props.autoScroll) return
  await nextTick()
  scrollToBottom()
})

onMounted(() => {
  nextTick(scrollToBottom)
})

defineExpose({ scrollToBottom })
</script>

<template>
  <div
    ref="scrollRef"
    class="h-full overflow-y-auto px-3 py-3 flex flex-col gap-3"
    role="log"
    aria-live="polite"
    aria-relevant="additions"
  >
    <template v-if="messages.length === 0">
      <CoreEmpty :icon="emptyIcon" :title="emptyTitle" :description="emptyDescription" />
    </template>
    <template v-else>
      <CoreChatMessage
        v-for="m in messages"
        :key="m.id"
        :role="m.role"
        :content="m.content"
        :timestamp="m.timestamp"
        :author-label="m.authorLabel"
        :pending="m.pending"
      />
    </template>
  </div>
</template>
