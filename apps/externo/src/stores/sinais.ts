import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { MeuSinal, SinalColetado } from '@/types/domain'

const SEED: MeuSinal[] = [
  { code: 'SIG-038', titulo: 'Dashboard lento ao filtrar por período', status: 'promovido', time: 'há 5 dias' },
  { code: 'SIG-029', titulo: 'Erro ao exportar com acentos no nome', status: 'analise', time: 'há 12 dias' },
]

let counter = 43

export const useSinaisStore = defineStore('sinais', () => {
  const meus = ref<MeuSinal[]>([...SEED])

  function registrar(sinal: SinalColetado, code?: string): string {
    const realCode = code ?? ('BL-0' + counter++)
    const titulo = sinal.title.trim() || sinal.literalRequest.slice(0, 60)
    meus.value.unshift({ code: realCode, titulo, status: 'triagem', time: 'agora mesmo' })
    return realCode
  }

  return { meus, registrar }
})
