import { createRouter, createWebHistory } from 'vue-router'
import { getStoredToken } from '@/services/api'
import AuthView from '@/views/AuthView.vue'
import TicketApiPage from '@/views/TicketApiPage.vue'

const routes = [
  {
    path: '/',
    redirect: '/tickets',
  },
  {
    path: '/login',
    name: 'login',
    component: AuthView,
    meta: { guestOnly: true },
  },
  {
    path: '/tickets',
    name: 'tickets',
    component: TicketApiPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/tickets',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const authenticated = Boolean(getStoredToken())

  if (to.meta.requiresAuth && !authenticated) {
    return { name: 'login' }
  }

  if (to.meta.guestOnly && authenticated) {
    return { name: 'tickets' }
  }

  return true
})

export default router
