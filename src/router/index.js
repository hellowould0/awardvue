import { createRouter, createWebHashHistory } from 'vue-router'

const HomeView = () => import('../views/HomeView.vue')
const AwardView = () => import('../views/AwardView.vue') 
const AuthorityView = () => import('../views/AuthorityView.vue')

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
  },
  {
    path: '/authority',
    name: 'authority',
    component: AuthorityView
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
