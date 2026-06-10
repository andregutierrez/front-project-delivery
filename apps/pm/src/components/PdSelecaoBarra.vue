<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CoreCluster,
  CoreStack,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreCallout,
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
const promotedSinais = computed(() => props.sinais.filter(s => s.state === 'Promoted'))
const hasNonPromoted = computed(() => props.sinais.some(s => s.state !== 'Promoted'))

const podeCriarSingle = computed(
  () => isSingle.value && titulo.value.trim().length > 0 && sinal.value?.state === 'Promoted' && !criando.value,
)
const podeCriarMulti = computed(
  () => !isSingle.value && promotedSinais.value.length > 0 && !criando.value,
)

async function criar() {
  if (isSingle.value) {
    if (!podeCriarSingle.value || !sinal.value) return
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

  if (!podeCriarMulti.value) return
  criando.value = true
  const resultados: { sinalCode: string; ok: boolean }[] = []
  for (const s of promotedSinais.value) {
    const code = await dossiesStore.criar(s.title, s)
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
        <CoreStack gap="xs">
          <!-- aviso: sinais não-promovidos ignorados no lote -->
          <CoreCallout v-if="isSingle && sinal?.state !== 'Promoted'" tone="warning" icon="TriangleAlert">
            O sinal {{ sinal?.code }} está no estado {{ sinal?.state }}. Apenas sinais no estado Promoted podem gerar dossiê.
          </CoreCallout>
          <CoreCallout v-else-if="!isSingle && hasNonPromoted" tone="warning" icon="TriangleAlert">
            {{ sinais.length - promotedSinais.length }} sinal{{ sinais.length - promotedSinais.length !== 1 ? 'is' : '' }} não está{{ sinais.length - promotedSinais.length !== 1 ? 'ão' : '' }} no estado Promoted e será{{ sinais.length - promotedSinais.length !== 1 ? 'ão' : '' }} ignorado{{ sinais.length - promotedSinais.length !== 1 ? 's' : '' }}.
          </CoreCallout>

          <CoreCluster align="center" gap="md">
            <CoreCluster align="center" gap="xs">
              <CoreBadge tone="brand" size="sm">{{ sinais.length }} selecionado{{ sinais.length !== 1 ? 's' : '' }}</CoreBadge>
              <CoreText v-if="isSingle" variant="body" weight="medium">{{ sinal?.code }} — {{ sinal?.title }}</CoreText>
            </CoreCluster>

            <!-- modo single: campo de título manual -->
            <span v-if="isSingle" class="barra-input">
              <CoreInput v-model="titulo" placeholder="Nome do dossiê…" @enter="criar" />
            </span>

            <!-- modo multi: título gerado automaticamente do sinal -->
            <CoreText v-else variant="caption" tone="subtle">
              Título gerado automaticamente a partir de cada sinal
            </CoreText>

            <CoreButton
              variant="primary"
              icon-right="ArrowRight"
              :disabled="isSingle ? !podeCriarSingle : !podeCriarMulti"
              :loading="criando"
              @click="criar"
            >
              {{ isSingle ? 'Criar dossiê' : `Criar ${promotedSinais.length} dossiê${promotedSinais.length !== 1 ? 's' : ''}` }}
            </CoreButton>

            <CoreButton variant="secondary" @click="emit('limpar')">Limpar</CoreButton>
          </CoreCluster>
        </CoreStack>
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
