import { ref, type Ref } from 'vue'
import type { DropPosition } from './useSortable'

/**
 * useDragBetweenLists — drag-and-drop entre múltiplas listas/colunas.
 *
 * Agnóstico de domínio: cada container expõe a ordem atual de IDs e,
 * opcionalmente, uma função `accepts(movedId, fromKey)` que veta drops.
 * Ao soltar, emite `onMove(payload)` com a nova ordem de IDs por container,
 * o ID movido, o container origem e o destino.
 *
 * Convive com `useSortable` (single-list). Use este para drag entre colunas.
 *
 * Uso típico:
 *   const { dragId, overKey, overId, dropPosition, handlers } = useDragBetweenLists({
 *     containers: {
 *       backlog: { getIds: () => backlog.value.map(i => i.id) },
 *       sprint:  { getIds: () => planned.value.map(i => i.id) },
 *     },
 *     onMove: ({ from, to, movedId }) => {
 *       if (from === 'backlog' && to === 'sprint') wi.update(movedId, { sprintId: sprint.id })
 *       else if (from === 'sprint' && to === 'backlog') wi.update(movedId, { sprintId: undefined })
 *     },
 *   })
 *
 * No template:
 *   <div :data-drag-container="'backlog'">
 *     <Row v-for="item in backlog"
 *          :data-drag-id="item.id"
 *          :data-drag-container="'backlog'"
 *          :draggable="true"
 *          v-on="handlers" />
 *   </div>
 */

export interface DragContainer {
  /** Retorna a ordem atual de IDs deste container. */
  getIds: () => string[]
  /** Opcional: veta drops que não devem ser aceitos. */
  accepts?: (movedId: string, fromKey: string) => boolean
}

export interface MovePayload {
  /** Container de origem. */
  from: string
  /** Container de destino. */
  to: string
  /** ID do item que foi movido. */
  movedId: string
  /** Índice de inserção no container destino. */
  insertIndex: number
  /** Nova ordem de IDs por container (apenas os afetados). */
  nextIdsByContainer: Record<string, string[]>
}

export interface UseDragBetweenListsOptions {
  containers: Record<string, DragContainer>
  onMove: (payload: MovePayload) => void
  /** Atributo HTML que identifica a linha. Default `data-drag-id`. */
  dragIdAttr?: string
  /** Atributo HTML que identifica o container. Default `data-drag-container`. */
  containerAttr?: string
}

export interface UseDragBetweenListsReturn {
  dragId: Ref<string | null>
  dragFromKey: Ref<string | null>
  overKey: Ref<string | null>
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

export function useDragBetweenLists(opts: UseDragBetweenListsOptions): UseDragBetweenListsReturn {
  const dragIdAttr = opts.dragIdAttr ?? 'data-drag-id'
  const containerAttr = opts.containerAttr ?? 'data-drag-container'

  const dragId = ref<string | null>(null)
  const dragFromKey = ref<string | null>(null)
  const overKey = ref<string | null>(null)
  const overId = ref<string | null>(null)
  const dropPosition = ref<DropPosition | null>(null)
  const isDragging = ref(false)

  function findAttr(target: EventTarget | null, attr: string): { el: HTMLElement; value: string } | null {
    let el = target as HTMLElement | null
    while (el && el !== document.body) {
      if (el.hasAttribute?.(attr)) {
        const value = el.getAttribute(attr)
        if (value) return { el, value }
      }
      el = el.parentElement
    }
    return null
  }

  function onDragstart(e: DragEvent) {
    const idHit = findAttr(e.target, dragIdAttr)
    const containerHit = idHit ? findAttr(idHit.el, containerAttr) : null
    if (!idHit || !containerHit) return
    dragId.value = idHit.value
    dragFromKey.value = containerHit.value
    isDragging.value = true
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', idHit.value)
    }
  }

  function onDragover(e: DragEvent) {
    if (!dragId.value || !dragFromKey.value) return
    const containerHit = findAttr(e.target, containerAttr)
    if (!containerHit) {
      overKey.value = null
      overId.value = null
      dropPosition.value = null
      return
    }
    const container = opts.containers[containerHit.value]
    if (!container) return
    if (container.accepts && !container.accepts(dragId.value, dragFromKey.value)) return

    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
    overKey.value = containerHit.value

    const rowHit = findAttr(e.target, dragIdAttr)
    if (rowHit && rowHit.value !== dragId.value) {
      const rect = rowHit.el.getBoundingClientRect()
      const midpoint = rect.top + rect.height / 2
      dropPosition.value = e.clientY < midpoint ? 'before' : 'after'
      overId.value = rowHit.value
    } else {
      overId.value = null
      dropPosition.value = null
    }
  }

  function onDragleave(e: DragEvent) {
    const next = findAttr((e as DragEvent).relatedTarget ?? null, containerAttr)
    if (!next || next.value !== overKey.value) {
      overKey.value = null
      overId.value = null
      dropPosition.value = null
    }
  }

  function onDrop(e: DragEvent) {
    if (!dragId.value || !dragFromKey.value || !overKey.value) return reset()
    const from = dragFromKey.value
    const to = overKey.value
    const movedId = dragId.value
    e.preventDefault()

    const sourceIds = opts.containers[from]!.getIds().slice()
    const targetIds = from === to ? sourceIds : opts.containers[to]!.getIds().slice()

    const fromIdx = sourceIds.indexOf(movedId)
    if (fromIdx < 0) return reset()

    sourceIds.splice(fromIdx, 1)

    let insertIndex: number
    if (overId.value) {
      const overIdx = (from === to ? sourceIds : targetIds).indexOf(overId.value)
      insertIndex = overIdx + (dropPosition.value === 'after' ? 1 : 0)
    } else {
      insertIndex = (from === to ? sourceIds : targetIds).length
    }

    if (from === to) {
      sourceIds.splice(insertIndex, 0, movedId)
    } else {
      targetIds.splice(insertIndex, 0, movedId)
    }

    const nextIdsByContainer: Record<string, string[]> =
      from === to ? { [from]: sourceIds } : { [from]: sourceIds, [to]: targetIds }

    opts.onMove({ from, to, movedId, insertIndex, nextIdsByContainer })
    reset()
  }

  function onDragend() {
    reset()
  }

  function reset() {
    dragId.value = null
    dragFromKey.value = null
    overKey.value = null
    overId.value = null
    dropPosition.value = null
    isDragging.value = false
  }

  return {
    dragId,
    dragFromKey,
    overKey,
    overId,
    dropPosition,
    isDragging,
    handlers: { onDragstart, onDragover, onDragleave, onDrop, onDragend },
  }
}
