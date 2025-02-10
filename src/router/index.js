import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../App.vue'

import TicketApiPage from '../views/TicketApiPage.vue'
import { createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: TicketApiPage
  },
  
]

const router = createRouter({
  history: createWebHistory(),
  routes
})
router.beforeEach((to, from, next) => {
  const appContent = document.querySelector('router-view');
  if (appContent) {
    appContent.innerHTML = '';
  }
  next(); 
});
export default router
