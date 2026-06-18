import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/radar' },
  {
    path: '/radar',
    name: 'radar',
    component: () => import('@/pages/RadarPage.vue'),
    meta: { title: 'Radar de sinais' },
  },
  {
    path: '/triagem',
    name: 'triagem',
    component: () => import('@/pages/TriagemPage.vue'),
    meta: { title: 'Rodada de triagem' },
  },
  {
    path: '/temas',
    name: 'temas',
    component: () => import('@/pages/TemasPage.vue'),
    meta: { title: 'Temas' },
  },
  {
    path: '/temas/:code',
    name: 'tema-detalhe',
    component: () => import('@/pages/TemaDetalhePage.vue'),
    meta: { title: 'Tema' },
  },
  {
    path: '/iniciativas',
    name: 'iniciativas',
    component: () => import('@/pages/IniciativasPage.vue'),
    meta: { title: 'Iniciativas' },
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.afterEach((to) => {
  const title = to.meta?.title as string | undefined
  document.title = title ? `${title} · ProjectsDelivery` : 'ProjectsDelivery'
})
