import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/components/layout/AppLayout.vue'),
      children: [
        { path: '', redirect: '/meetings' },
        { path: 'meetings', name: 'Meetings', component: () => import('@/views/meeting/MeetingCenter.vue') },
        { path: 'meetings/:id', name: 'MeetingDetail', component: () => import('@/views/meeting/MeetingDetail.vue') },
        { path: 'my-registrations', name: 'MyRegistrations', component: () => import('@/views/meeting/MyRegistrations.vue'), meta: { requiresAuth: true } },
        { path: 'volunteer', name: 'Volunteer', component: () => import('@/views/volunteer/RecruitmentHall.vue') },
        { path: 'volunteer/:id', name: 'VolunteerDetail', component: () => import('@/views/volunteer/RecruitmentDetail.vue') },
        { path: 'my-applications', name: 'MyApplications', component: () => import('@/views/volunteer/MyApplications.vue'), meta: { requiresAuth: true } },
        { path: 'profile', name: 'Profile', component: () => import('@/views/profile/ProfileView.vue'), meta: { requiresAuth: true } },
        { path: 'tickets', name: 'Tickets', component: () => import('@/views/profile/TicketList.vue'), meta: { requiresAuth: true } },
        { path: 'ticket/:id', name: 'TicketDetail', component: () => import('@/views/profile/TicketDetail.vue'), meta: { requiresAuth: true } },
        { path: 'checkin', name: 'CheckIn', component: () => import('@/views/volunteer/CheckIn.vue'), meta: { requiresAuth: true } },
        { path: 'tasks', name: 'Tasks', component: () => import('@/views/volunteer/TaskBoard.vue'), meta: { requiresAuth: true } },
        { path: 'training', name: 'Training', component: () => import('@/views/volunteer/TrainingCenter.vue'), meta: { requiresAuth: true } },
      ],
    },
    { path: '/login', name: 'Login', component: () => import('@/views/auth/LoginView.vue') },
    { path: '/register', name: 'Register', component: () => import('@/views/auth/RegisterView.vue') },
    { path: '/role-select', name: 'RoleSelect', component: () => import('@/views/auth/RoleSelect.vue') },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFound.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
})

export default router
