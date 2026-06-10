<script setup lang="ts">
import { ref } from 'vue'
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
  CoreCheckbox,
  CoreButton,
  CoreEmpty,
} from '@andregutierrez/core-ui'

interface ConvitePesquisa {
  key: string
  titulo: string
  responsavel: string
  prazo: string
  tipo: string
  autorizado: boolean
}

const convites = ref<ConvitePesquisa[]>([
  { key: 'p1', titulo: 'Pesquisa de usabilidade – fluxo de reporte', responsavel: 'Ana Lima', prazo: '2026-06-30', tipo: 'Entrevista', autorizado: false },
  { key: 'p2', titulo: 'Survey de satisfação – portal externo', responsavel: 'Carlos Mota', prazo: '2026-07-10', tipo: 'Questionário', autorizado: true },
  { key: 'p3', titulo: 'Teste de conceito – novo dashboard', responsavel: 'Beatriz Souza', prazo: '2026-07-15', tipo: 'Teste de usabilidade', autorizado: false },
])

function toggleAutorizacao(key: string) {
  const item = convites.value.find(c => c.key === key)
  if (item) item.autorizado = !item.autorizado
}
</script>

<template>
  <CorePageHeader
    eyebrow="Pesquisas de usuário"
    title="Minhas pesquisas"
    description="Convites para participar de pesquisas de usuário. Autorize sua participação abaixo."
  />

  <CoreContainer size="md">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreEmpty
          v-if="convites.length === 0"
          icon="ClipboardList"
          title="Nenhum convite no momento"
          description="Você será notificado quando houver novas pesquisas disponíveis."
        />

        <CorePanel
          v-else
          icon="ClipboardList"
          title="Convites recebidos"
          :count="convites.length"
        >
          <CoreStack gap="none">
            <CoreListRow
              v-for="c in convites"
              :key="c.key"
              flat
            >
              <CoreStack gap="xs">
                <CoreCluster gap="xs" align="center">
                  <CoreBadge tone="info" size="xs">{{ c.tipo }}</CoreBadge>
                  <CoreText variant="body" weight="semibold" as="span">{{ c.titulo }}</CoreText>
                </CoreCluster>
                <CoreCluster gap="xs">
                  <CoreText variant="caption" tone="subtle" as="span">{{ c.responsavel }}</CoreText>
                  <CoreText variant="caption" tone="subtle" as="span">· prazo {{ c.prazo }}</CoreText>
                </CoreCluster>
              </CoreStack>
              <template #end>
                <CoreCluster gap="xs" align="center">
                  <CoreText variant="caption" tone="subtle" as="span">Autorizar</CoreText>
                  <CoreCheckbox
                    :model-value="c.autorizado"
                    :aria-label="`Autorizar participação em ${c.titulo}`"
                    @update:model-value="toggleAutorizacao(c.key)"
                  />
                </CoreCluster>
              </template>
            </CoreListRow>
          </CoreStack>
        </CorePanel>

        <CoreText variant="caption" tone="subtle">
          Sua participação é voluntária. Você pode revogar a autorização a qualquer momento.
        </CoreText>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
