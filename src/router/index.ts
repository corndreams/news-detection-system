import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import NewsDetail from '../views/NewsDetail.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/news/:id',
      name: 'newsDetail',
      component: NewsDetail
    },
    {
      path: '/single',
      name: 'Single',
      component: () => import('../views/SingleCheck.vue')
    },
    {
      path: '/batch',
      name: 'Batch',
      component: () => import('../views/BatchCheck.vue')
    },
    {
      path: '/other',
      name: 'Other',
      component: () => import('../views/Other.vue')
    },
    {
      path: '/my',
      name: 'My',
      component: () => import('../views/My.vue')
    }
  ]
})

export default router
