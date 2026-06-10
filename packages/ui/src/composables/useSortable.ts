import { ref, type Ref } from 'vue'

/**
 * useSortable — drag-and-drop HTML5 nativo para listas reordenáveis.
 *
 * Agnóstico de domínio: opera sobre uma lista de IDs e emite o evento
 * `onReorder` com a nova ordem. O consumidor decide como persistir.
 *
 * Uso típico:
 *   const { dragId, overId, dropPosition, handlers } = useSortable({
 *     getIds: () => items.value.map(i => i.id),
 *     onReorder: (next) => store.reorder(next),
 *   })
 *   <tr v-for="item in items"
 *       :data-drag-id="item.id"
 *       :draggable="true"
 *       v-on="handlers" />
 */

export type DropPosition = 'before' | 'after'

export interface UseSortableOptions {
  /** Função que retorna a ordem atual de IDs. Chamada a cada reorder. */
  getIds: () => string[]
  /** Callback com a nova ordem de IDs após o drop. */
  onReorder: (nextIds: string[]) => void
  /** Atributo HTML para identificar a linha alvo. Default: `data-drag-id`. */
  dataAttr?: string
}

export interface UseSortableReturn {
  dragId: Ref<string | null>
  overId: Ref<string | null>
  dropPosition: Ref<DropPosition | null>
  isDragging: Ref<boolean>
  handlers: {
    onDragstart: (e: DragEvent) => void
    onDragover: (e: DragEvent) => void
    onDragleave: (e: DragEvent) => void
    onDrop: (e: DragEvent) => void
    onDragend: () => void
  }
}

export function useSortable(opts: UseSortableOptions): UseSortableReturn {
  const attr = opts.dataAttr ?? 'data-drag-id'
  const dragId = ref<string | null>(null)
  const overId = ref<string | null>(null)
  const dropPosition = ref<DropPosition | null>(null)
  const isDragging = ref(false)

  function findRowId(target: EventTarget | null): string | null {
    let el = target as HTMLElement | null
    while (el && el !== document.body) {
      if (el.hasAttribute?.(attr)) return el.getAttribute(attr)
      el = el.parentElement
    }
    return null
  }

  function findRowEl(target: EventTarget | null): HTMLElement | null {
    let el = target as HTMLElement | null
    while (el && el !== document.body) {
      if (el.hasAttribute?.(attr)) return el
      el = el.parentElement
    }
    return null
  }

  function onDragstart(e: DragEvent) {
    const id = findRowId(e.target)
    if (!id) return
    dragId.value = id
    isDragging.value = true
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', id)
    }
  }

  function onDragover(e: DragEvent) {
    if (!dragId.value) return
    const row = findRowEl(e.target)
    const id = row?.getAttribute(attr) ?? null
    if (!id || id === dragId.value) {
      overId.value = null
      dropPosition.value = null
      return
    }
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
    const rect = row!.getBoundingClientRect()
    const midpoint = rect.top + rect.height / 2
    dropPosition.value = e.clientY < midpoint ? 'before' : 'after'
    overId.value = id
  }

  function onDragleave(e: DragEvent) {
    // Só limpa se sair da área da linha alvo atual
    const next = findRowId((e as DragEvent).relatedTarget ?? null)
    if (next !== overId.value) {
      overId.value = null
      dropPosition.value = null
    }
  }

  function onDrop(e: DragEvent) {
    if (!dragId.value || !overId.value || !dropPosition.value) return reset()
    e.preventDefault()
    const ids = opts.getIds()
    const from = ids.indexOf(dragId.value)
    const toRaw = ids.indexOf(overId.value)
    if (from < 0 || toRaw < 0 || from === toRaw) return reset()
    const next = ids.slice()
    next.splice(from, 1)
    let insertAt = next.indexOf(overId.value)
    if (dropPosition.value === 'after') insertAt += 1
    next.splice(insertAt, 0, dragId.value)
    opts.onReorder(next)
    reset()
  }

  function onDragend() {
    reset()
  }

  function reset() {
    dragId.value = null
    overId.value = null
    dropPosition.value = null
    isDragging.value = false
  }

  return {
    dragId,
    overId,
    dropPosition,
    isDragging,
    handlers: { onDragstart, onDragover, onDragleave, onDrop, onDragend },
  }
}
