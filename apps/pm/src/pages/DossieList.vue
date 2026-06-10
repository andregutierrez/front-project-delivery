<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CorePanel,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreIcon,
  CoreScrollArea,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import PdDossieRow from '@/components/PdDossieRow.vue'
import { useDossiesStore } from '@/stores/dossies'

interface SugestaoIA {
  descricao: string
  codigosRelacionados?: string[]
}

const sugestoesIA = ref<SugestaoIA[]>([
  { descricao: 'possível consolidação', codigosRelacionados: ['DOS-004', 'DOS-002'] },
  { descricao: 'dossiê sem validação há 7 dias' },
])

const sugestoesIATexto = computed(() =>
  sugestoesIA.value
    .map(s => s.codigosRelacionados?.length
      ? `${s.descricao} ${s.codigosRelacionados.join('||')}`
      : s.descricao,
    )
    .join(' · '),
)

const dossiesStore = useDossiesStore()
const router = useRouter()

onMounted(() => dossiesStore.carregar())
</script>

<template>
  <CorePageHeader
    eyebrow="F01 · Descoberta"
    title="Dossiês"
    description="Cada dossiê consolida imersão, pesquisa qualitativa e hipóteses de um tema."
  >
    <template #actions>
      <CoreCluster gap="sm" align="center" :wrap="false">
        <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
        <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/sinais')">
          Voltar aos sinais
        </CoreButton>
      </CoreCluster>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CorePanel icon="FolderOpen" title="Dossiês" :count="dossiesStore.lista.length" code="dossier_get_v1" padding="none">
        <template #actions>
          <CoreButton variant="ai-subtle" size="sm" icon-left="Sparkles">Pedir à IA</CoreButton>
        </template>

        <CoreEmpty v-if="dossiesStore.loading" icon="LoaderCircle" title="Carregando dossiês…" description="Aguarde enquanto buscamos os dados." />
        <CoreEmpty v-else-if="dossiesStore.error" icon="CircleAlert" :title="dossiesStore.error" description="Verifique a conexão com o servidor e tente novamente." />
        <CoreEmpty
          v-else-if="dossiesStore.lista.length === 0"
          icon="FolderOpen"
          title="Nenhum dossiê criado"
          description="Selecione um sinal promovido na tela de Feed e crie o primeiro dossiê."
        />

        <CoreScrollArea v-else max-height="60vh" padding="none">
          <CoreStack gap="none">
            <PdDossieRow
              v-for="dossie in dossiesStore.lista"
              :key="dossie.key"
              :dossie="dossie"
              @abrir="router.push(`/dossies/${dossie.key}`)"
            />
          </CoreStack>
        </CoreScrollArea>

        <button v-if="sugestoesIA.length > 0" type="button" class="sugestoes-strip">
          <CoreIcon name="Sparkles" :size="13" />
          <span>
            <strong>{{ sugestoesIA.length }} sugestões da IA</strong> — {{ sugestoesIATexto }}
          </span>
          <span class="sugestoes-strip__arrow">Revisar →</span>
        </button>
      </CorePanel>
    </CoreSection>
  </CoreContainer>
</template>

<style scoped>
.sugestoes-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 14px;
  border: 0;
  border-top: 1px solid var(--core-line-2);
  border-left: 2px solid var(--core-ai-500);
  background: var(--core-ai-tint);
  color: var(--core-ai-700);
  font: inherit;
  font-size: var(--core-text-xs);
  cursor: pointer;
  text-align: left;
}
.sugestoes-strip:hover { background: var(--core-ai-50); }
.sugestoes-strip__arrow { margin-left: auto; font-weight: 600; }
</style>
