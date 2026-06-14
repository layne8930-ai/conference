import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: () => import('@/views/LoginView.vue') },
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/Dashboard.vue') },
        { path: 'conferences', name: 'ConferenceList', component: () => import('@/views/ConferenceList.vue') },
        { path: 'conferences/new', name: 'ConferenceNew', component: () => import('@/views/ConferenceForm.vue') },
        { path: 'conferences/:id/edit', name: 'ConferenceEdit', component: () => import('@/views/ConferenceForm.vue') },
        { path: 'conferences/:id/registrations', name: 'RegistrationsList', component: () => import('@/views/RegistrationsList.vue') },
        { path: 'volunteers', name: 'VolunteerList', component: () => import('@/views/VolunteerList.vue') },
        { path: 'volunteers/new', name: 'VolunteerNew', component: () => import('@/views/VolunteerForm.vue') },
        { path: 'volunteers/:id/edit', name: 'VolunteerEdit', component: () => import('@/views/VolunteerForm.vue') },
        { path: 'volunteers/:id/applications', name: 'ApplicationsList', component: () => import('@/views/ApplicationsList.vue') },
        { path: 'users', name: 'UserList', component: () => import('@/views/UserList.vue') },
        { path: 'checkin', name: 'Checkin', component: () => import('@/views/CheckinView.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn()) {
    return { name: 'Login' }
  }
})

export default router
