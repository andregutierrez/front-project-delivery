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
  {
    path: '/specs',
    name: 'specs',
    component: () => import('@/pages/SpecList.vue'),
    meta: { title: 'Especificações' },
  },
  {
    path: '/specs/:key',
    name: 'spec-detalhe',
    component: () => import('@/pages/SpecDetalhe.vue'),
    meta: { title: 'Especificação' },
  },
  {
    path: '/arquitetura',
    name: 'arquitetura',
    component: () => import('@/pages/ArqList.vue'),
    meta: { title: 'Arquitetura' },
  },
  {
    path: '/arquitetura/:key',
    name: 'arq-detalhe',
    component: () => import('@/pages/ArqDetalhe.vue'),
    meta: { title: 'Baseline' },
  },
  {
    path: '/review',
    name: 'review',
    component: () => import('@/pages/CodeReview.vue'),
    meta: { title: 'Code Review' },
  },
  {
    path: '/plano',
    name: 'plano',
    component: () => import('@/pages/PlanoDev.vue'),
    meta: { title: 'Plano de dev' },
  },
  {
    path: '/design-spec',
    name: 'design-spec',
    component: () => import('@/pages/DesignSpec.vue'),
    meta: { title: 'Design Spec' },
  },
  {
    path: '/portfolio',
    name: 'portfolio',
    component: () => import('@/pages/Portfolio.vue'),
    meta: { title: 'Portfolio' },
  },
  {
    path: '/ciclo',
    name: 'ciclo',
    component: () => import('@/pages/CicloPos.vue'),
    meta: { title: 'Ciclo pós-impl' },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('@/pages/Admin.vue'),
    meta: { title: 'Admin' },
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
