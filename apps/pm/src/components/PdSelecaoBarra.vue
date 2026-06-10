<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CoreCluster,
  CoreBadge,
  CoreButton,
  CoreInput,
} from '@andregutierrez/core-ui'
import { useDossiesStore } from '@/stores/dossies'
import { useToast } from 'primevue/usetoast'
import { useRouter } from 'vue-router'
import type { SinalPm } from '@/types/domain'

const props = defineProps<{
  sinais: SinalPm[]
}>()

const emit = defineEmits<{ limpar: [] }>()

const titulo = ref('')
const criando = ref(false)
const dossiesStore = useDossiesStore()
const toast = useToast()
const router = useRouter()

const isSingle = computed(() => props.sinais.length === 1)
const sinal = computed(() => props.sinais[0] ?? null)

const podeCriar = computed(
  () => !criando.value && (isSingle.value ? titulo.value.trim().length > 0 : props.sinais.length > 0),
)

async function criar() {
  if (!podeCriar.value) return

  if (isSingle.value) {
    if (!sinal.value) return
    criando.value = true
    const t = titulo.value.trim()
    const code = await dossiesStore.criar(t, sinal.value)
    criando.value = false
    if (code) {
      toast.add({ severity: 'success', summary: `${code} criado`, detail: `Dossiê "${t}" criado com sucesso.`, life: 4000 })
      titulo.value = ''
      emit('limpar')
      router.push('/dossies')
    } else {
      toast.add({ severity: 'error', summary: 'Erro ao criar dossiê', detail: dossiesStore.error ?? 'Tente novamente.', life: 5000 })
    }
    return
  }

  criando.value = true
  const resultados: { sinalCode: string; ok: boolean }[] = []
  for (const s of props.sinais) {
    const nome = titulo.value.trim() || s.title
    const code = await dossiesStore.criar(nome, s)
    resultados.push({ sinalCode: s.code, ok: !!code })
  }
  criando.value = false

  const ok = resultados.filter(r => r.ok)
  const fail = resultados.filter(r => !r.ok)
  if (ok.length > 0) {
    toast.add({
      severity: 'success',
      summary: `${ok.length} dossiê${ok.length !== 1 ? 's' : ''} criado${ok.length !== 1 ? 's' : ''}`,
      detail: ok.map(r => r.sinalCode).join(', '),
      life: 4000,
    })
  }
  if (fail.length > 0) {
    toast.add({
      severity: 'warn',
      summary: `${fail.length} falha${fail.length !== 1 ? 's' : ''}`,
      detail: `Sinais ${fail.map(r => r.sinalCode).join(', ')} não puderam ser processados.`,
      life: 6000,
    })
  }
  emit('limpar')
  router.push('/dossies')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="slide-up">
      <div v-if="sinais.length > 0" class="barra">
        <CoreCluster align="center" gap="md">
          <CoreBadge tone="brand" size="sm">{{ sinais.length }} selecionado{{ sinais.length !== 1 ? 's' : '' }}</CoreBadge>

          <span class="barra-input">
            <CoreInput v-model="titulo" placeholder="Nome do dossiê…" @enter="criar" />
          </span>

          <CoreButton
            variant="primary"
            icon-right="ArrowRight"
            :disabled="!podeCriar"
            :loading="criando"
            @click="criar"
          >
            {{ isSingle ? 'Criar dossiê' : `Criar ${sinais.length} dossiê${sinais.length !== 1 ? 's' : ''}` }}
          </CoreButton>

          <CoreButton variant="secondary" @click="emit('limpar')">Limpar</CoreButton>
        </CoreCluster>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.barra {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: var(--core-z-sticky, 200);
  padding: 12px 24px;
  background: var(--core-surface);
  border-top: 1px solid var(--core-line);
  box-shadow: 0 -4px 24px rgba(26, 23, 20, 0.08);
}
.barra-input {
  flex: 1;
  min-width: 200px;
  max-width: 400px;
}
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
