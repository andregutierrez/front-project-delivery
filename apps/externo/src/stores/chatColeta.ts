import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ChatMessageItem } from '@andregutierrez/core-ui'
import { sinalColetadoVazio } from '@/types/domain'
import type { SinalColetado } from '@/types/domain'
import * as signalR from '@microsoft/signalr'
import { useSinaisStore } from '@/stores/sinais'

// 0=não iniciado, 1=em andamento, 5=revisão (aguardando confirmação)
export type FaseColeta = 0 | 1 | 5

interface SignalPayload {
  title: string
  literalRequest: string
  pain: string
  suggestedSolution: string
  dimensionDescription: string
  dimensionConfidence: 'Low' | 'Medium' | 'High'
  openQuestions: string[]
}

let msgId = 0
function novoId() { return String(++msgId) }

export const useChatColetaStore = defineStore('chatColeta', () => {
  const fase = ref<FaseColeta>(0)
  const messages = ref<ChatMessageItem[]>([])
  const sinal = ref<SinalColetado>(sinalColetadoVazio())
  const typing = ref(false)
  const concluido = ref(false)
  const codigoRegistrado = ref<string | null>(null)

  let connection: signalR.HubConnection | null = null
  let typingMsgId: string | null = null

  const faseLabel = computed<string>(() => {
    if (fase.value === 5) return 'Revisão'
    if (fase.value === 1) return 'Coleta em andamento'
    return ''
  })

  const previewPreenchido = computed(() => {
    const s = sinal.value
    return !!(s.title || s.dimensionDescription || s.pain)
  })

  function _addIA(texto: string) {
    messages.value.push({ id: novoId(), role: 'assistant', content: texto })
  }

  function _addUser(texto: string) {
    messages.value.push({ id: novoId(), role: 'user', content: texto })
  }

  function _onIniciarTyping() {
    typingMsgId = novoId()
    messages.value.push({ id: typingMsgId, role: 'assistant', content: '...', pending: true })
    typing.value = true
  }

  function _onPararTyping() {
    if (typingMsgId) {
      const idx = messages.value.findIndex((m) => m.id === typingMsgId)
      if (idx !== -1) messages.value.splice(idx, 1)
      typingMsgId = null
    }
    typing.value = false
  }

  function _buildConnection(): signalR.HubConnection {
    return new signalR.HubConnectionBuilder()
      .withUrl('/hubs/agente')
      .withAutomaticReconnect()
      .build()
  }

  async function iniciar() {
    fase.value = 0
    messages.value = []
    sinal.value = sinalColetadoVazio()
    typing.value = false
    concluido.value = false
    codigoRegistrado.value = null
    typingMsgId = null

    if (connection) {
      await connection.stop().catch(() => {})
      connection = null
    }

    connection = _buildConnection()

    connection.on('iniciarTyping', _onIniciarTyping)
    connection.on('pararTyping', _onPararTyping)

    connection.on('receberMensagem', (texto: string) => {
      _addIA(texto)
    })

    connection.on('sinalCapturado', (payload: SignalPayload) => {
      sinal.value = {
        title: payload.title,
        literalRequest: payload.literalRequest,
        pain: payload.pain,
        suggestedSolution: payload.suggestedSolution,
        dimensionDescription: payload.dimensionDescription,
        dimensionConfidence: payload.dimensionConfidence,
        openQuestions: payload.openQuestions ?? [],
        evidencia: sinal.value.evidencia,
      }
      fase.value = 5
    })

    connection.on('sinalRegistrado', (code: string, _key: string) => {
      useSinaisStore().registrar(sinal.value, code)
      codigoRegistrado.value = code
      concluido.value = true
    })

    connection.on('erroRegistroSinal', (_mensagem: string) => {
      _addIA('Não foi possível registrar o sinal no momento. Tente novamente em instantes.')
    })

    await connection.start()
    fase.value = 1
    await connection.invoke('IniciarSessao')
  }

  async function enviar(texto: string) {
    if (!texto.trim() || typing.value || !connection) return
    _addUser(texto)
    await connection.invoke('EnviarMensagem', texto)
  }

  function anexarEvidencia(files: File[]) {
    const file = files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result
      if (typeof dataUrl === 'string') {
        sinal.value.evidencia = { dataUrl, nome: file.name }
        _addUser(`📎 Evidência anexada: ${file.name}`)
      }
    }
    reader.readAsDataURL(file)
  }

  function removerEvidencia() {
    sinal.value.evidencia = null
  }

  function reiniciar() {
    iniciar()
  }

  return {
    fase,
    messages,
    sinal,
    typing,
    concluido,
    codigoRegistrado,
    faseLabel,
    previewPreenchido,
    iniciar,
    enviar,
    anexarEvidencia,
    removerEvidencia,
    reiniciar,
  }
})
