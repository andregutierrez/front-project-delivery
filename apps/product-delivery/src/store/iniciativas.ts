import { defineStore } from 'pinia'
import { computed } from 'vue'
import { state, persist } from './state'

export const useIniciativasStore = defineStore('iniciativas', () => {
  const iniciativa = computed(() => state.iniciativa)
  const existe = computed(() => !!state.iniciativa)

  function instanciar() {
    state.iniciativa = { code: 'INIT-001' }
    persist()
  }
  function limpar() {
    state.iniciativa = null
    persist()
  }

  return { iniciativa, existe, instanciar, limpar }
})
