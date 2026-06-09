import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/sinais' },
  {
    path: '/sinais',
    name: 'sinais',
    component: () => import('@/pages/SelecionarSinais.vue'),
    meta: { title: 'Feed de sinais' },
  },
  {
    path: '/dossies',
    name: 'dossies',
    component: () => import('@/pages/DossieList.vue'),
    meta: { title: 'Dossiês' },
  },
  {
    path: '/dossies/:key',
    name: 'dossie-detalhe',
    component: () => import('@/pages/DossieDetalhe.vue'),
    meta: { title: 'Dossiê' },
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
