import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/reportar',
  },
  {
    path: '/reportar',
    name: 'reportar-necessidade',
    component: () => import('@/pages/ReportarNecessidade.vue'),
    meta: { title: 'Reportar necessidade' },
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
