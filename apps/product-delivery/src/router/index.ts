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
  { path: '/specs', name: 'specs', component: () => import('@/pages/SpecsPage.vue'), meta: { title: 'Specs & Ledger' } },
  { path: '/specs/:code', name: 'spec-detalhe', component: () => import('@/pages/SpecDetalhePage.vue'), meta: { title: 'Spec' } },
  { path: '/arquitetura', name: 'arquitetura', component: () => import('@/pages/ArquiteturaPage.vue'), meta: { title: 'Arquitetura' } },
  { path: '/arquitetura/:code', name: 'arq-detalhe', component: () => import('@/pages/ArqDetalhePage.vue'), meta: { title: 'Baseline' } },
  { path: '/design-spec', name: 'design-spec', component: () => import('@/pages/DesignSpecPage.vue'), meta: { title: 'Design Spec' } },
  { path: '/plano', name: 'plano', component: () => import('@/pages/PlanoPage.vue'), meta: { title: 'Plano de implementação' } },
  { path: '/review', name: 'review', component: () => import('@/pages/ReviewPage.vue'), meta: { title: 'Code Review' } },
  { path: '/ciclo', name: 'ciclo', component: () => import('@/pages/CicloPage.vue'), meta: { title: 'Ciclo pós-impl' } },
  { path: '/portfolio', name: 'portfolio', component: () => import('@/pages/PortfolioPage.vue'), meta: { title: 'Portfolio' } },
  { path: '/admin', name: 'admin', component: () => import('@/pages/AdminPage.vue'), meta: { title: 'Admin' } },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.afterEach((to) => {
  const title = to.meta?.title as string | undefined
  document.title = title ? `${title} · ProjectsDelivery` : 'ProjectsDelivery'
})
