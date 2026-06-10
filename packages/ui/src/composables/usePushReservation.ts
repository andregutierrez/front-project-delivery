import { reactive, computed } from 'vue'

/**
 * Reserva de espaço para drawers em modo "push" (D048).
 *
 * Drawers `position: fixed` (teleportados para fora do fluxo de layout) não
 * conseguem empurrar o conteúdo por conta própria. Este singleton coordena
 * quanto espaço cada drawer aberto em modo push reserva, por lado. O
 * `CoreAppShell` consome `reserved` e aplica como padding na coluna de
 * conteúdo — o conteúdo encolhe e o drawer ocupa a faixa liberada.
 *
 * Drawers que já vivem no fluxo (ex.: `CoreSidePanel` como irmão flex do
 * `<main>`) NÃO usam este mecanismo — eles empurram nativamente.
 *
 * Singleton: o estado vive no escopo do módulo, criado uma vez por bundle.
 */

type Side = 'left' | 'right'

interface Reservation {
  side: Side
  width: number
}

const reservations = reactive(new Map<string, Reservation>())

const reserved = computed(() => {
  let left = 0
  let right = 0
  for (const r of reservations.values()) {
    // Drawers do mesmo lado se sobrepõem — reserva o maior, nunca a soma.
    if (r.side === 'left') left = Math.max(left, r.width)
    else right = Math.max(right, r.width)
  }
  return { left, right }
})

export function usePushReservation() {
  function reserve(id: string, side: Side, width: number) {
    reservations.set(id, { side, width })
  }
  function release(id: string) {
    reservations.delete(id)
  }
  return { reserve, release, reserved }
}
