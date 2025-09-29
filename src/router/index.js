import { createRouter, createWebHashHistory } from 'vue-router'

const HomeView = () => import('../views/HomeView.vue')
const AwardView = () => import('../views/AwardView.vue')  

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/award',
    name: 'award',
    component: AwardView,
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
