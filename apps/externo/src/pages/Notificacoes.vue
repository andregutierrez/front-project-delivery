<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CorePanel,
  CoreListRow,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreSegmented,
  CoreEmpty,
} from '@andregutierrez/core-ui'

interface Notificacao {
  key: string
  titulo: string
  descricao: string
  data: string
  tipo: string
  lida: boolean
}

const notificacoes = ref<Notificacao[]>([
  { key: 'n1', titulo: 'Pesquisa disponível', descricao: 'Você foi convidado para participar de "Pesquisa de usabilidade – fluxo de reporte".', data: '2026-06-10', tipo: 'Pesquisa', lida: false },
  { key: 'n2', titulo: 'Necessidade reportada com sucesso', descricao: 'Sua necessidade NEG-042 foi registrada e está em análise.', data: '2026-06-09', tipo: 'Sistema', lida: false },
  { key: 'n3', titulo: 'Atualização de status', descricao: 'O dossiê DISC-002 relacionado à sua necessidade foi validado.', data: '2026-06-05', tipo: 'Atualização', lida: true },
  { key: 'n4', titulo: 'Lembrete de pesquisa', descricao: 'O prazo para "Survey de satisfação – portal externo" se encerra em 10 dias.', data: '2026-06-01', tipo: 'Pesquisa', lida: true },
])

const filtroOpcoes = [
  { value: 'todas', label: 'Todas' },
  { value: 'nao-lidas', label: 'Não lidas' },
]
const filtro = ref<'todas' | 'nao-lidas'>('todas')

const naoLidas = computed(() => notificacoes.value.filter(n => !n.lida))
const exibidas = computed(() =>
  filtro.value === 'nao-lidas' ? naoLidas.value : notificacoes.value,
)

function marcarLida(key: string) {
  const item = notificacoes.value.find(n => n.key === key)
  if (item) item.lida = true
}

function marcarTodasLidas() {
  notificacoes.value.forEach(n => { n.lida = true })
}
</script>

<template>
  <CorePageHeader
    eyebrow="Central de notificações"
    title="Notificações"
    description="Atualizações sobre suas necessidades reportadas, pesquisas e status de dossiês."
  />

  <CoreContainer size="md">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreCluster gap="sm" align="center" justify="between" wrap>
          <CoreSegmented v-model="filtro" :options="filtroOpcoes" aria-label="Filtrar notificações" />
          <CoreButton
            v-if="naoLidas.length > 0"
            variant="ghost"
            size="sm"
            @click="marcarTodasLidas"
          >
            Marcar todas como lidas
          </CoreButton>
        </CoreCluster>

        <CorePanel
          icon="Bell"
          title="Não lidas"
          :count="naoLidas.length"
        >
          <CoreEmpty
            v-if="exibidas.length === 0"
            icon="BellOff"
            title="Nenhuma notificação"
            description="Você está em dia com todas as suas notificações."
          />

          <CoreStack v-else gap="none">
            <CoreListRow
              v-for="n in exibidas"
              :key="n.key"
              flat
              :accent="!n.lida ? 'accent' : undefined"
            >
              <CoreStack gap="xs">
                <CoreCluster gap="xs" align="center">
                  <CoreBadge tone="info" size="xs">{{ n.tipo }}</CoreBadge>
                  <CoreText variant="body" weight="semibold" as="span">{{ n.titulo }}</CoreText>
                  <CoreBadge v-if="!n.lida" tone="brand" size="xs">Nova</CoreBadge>
                </CoreCluster>
                <CoreText variant="caption" tone="subtle" as="span">{{ n.descricao }}</CoreText>
                <CoreText variant="mono" tone="subtle" as="span">{{ n.data }}</CoreText>
              </CoreStack>
              <template #end>
                <CoreButton
                  v-if="!n.lida"
                  variant="ghost"
                  size="xs"
                  @click="marcarLida(n.key)"
                >
                  Marcar como lida
                </CoreButton>
              </template>
            </CoreListRow>
          </CoreStack>
        </CorePanel>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
