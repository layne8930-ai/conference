<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <div v-if="authStore.isLoggedIn && authStore.user">
      <!-- User Header -->
      <div class="bg-gradient-to-br from-blue-900 to-indigo-800 dark:from-gray-800 dark:to-gray-900 text-paper px-6 py-8 rounded-lg mb-6">
        <div class="font-mono text-xs tracking-[0.35em] uppercase opacity-70 mb-3">
          Member · No. {{ authStore.user.memberNo }}
        </div>
        <div class="flex items-center gap-4">
          <el-avatar :size="64" class="flex-shrink-0">
            {{ authStore.user.nickname.charAt(0) }}
          </el-avatar>
          <div>
            <h1 class="font-display text-3xl leading-tight">{{ authStore.user.nickname }}</h1>
            <div class="text-xs opacity-80 font-mono mt-1">
              {{ authStore.user.major }} · {{ authStore.user.grade }} · {{ roleText }}
            </div>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="text-center p-4 border border-rule dark:border-paper/20 rounded"
        >
          <div class="font-display text-3xl text-accent">{{ stat.value }}</div>
          <div class="text-xs tracking-[0.25em] uppercase font-mono text-ink-soft dark:text-paper/60 mt-1">
            {{ stat.label }}
          </div>
        </div>
      </div>

      <!-- Shortcuts -->
      <div class="border-t border-b border-rule dark:border-paper/20 py-2 mb-4 flex items-baseline gap-3">
        <span class="font-mono text-xs tracking-[0.35em] uppercase text-accent">Shortcuts</span>
        <span class="font-display text-xl text-ink dark:text-paper">{{ t('profile.shortcuts') }}</span>
      </div>
      <div class="grid grid-cols-4 gap-3 mb-6">
        <button
          v-for="shortcut in shortcuts"
          :key="shortcut.label"
          @click="handleShortcut(shortcut.path)"
          class="border border-rule dark:border-paper/20 py-4 text-center hover:bg-accent/10 transition-colors rounded"
        >
          <div class="text-2xl text-accent leading-none mb-2">{{ shortcut.icon }}</div>
          <div class="text-xs font-mono tracking-widest text-ink-soft dark:text-paper/60">
            {{ t(shortcut.label) }}
          </div>
        </button>
      </div>

      <!-- Menu Items -->
      <div class="space-y-0">
        <button
          v-for="item in menuItems"
          :key="item.label"
          @click="handleMenuItem(item.action)"
          class="w-full flex justify-between items-center py-4 border-b border-rule dark:border-paper/20 font-serif text-base text-ink dark:text-paper hover:text-accent transition-colors"
        >
          <span>{{ t(item.label) }}</span>
          <span class="text-ink-soft dark:text-paper/50">›</span>
        </button>
      </div>
    </div>

    <div v-else class="text-center py-20">
      <el-empty description="请先登录">
        <el-button type="primary" @click="router.push('/login')">
          {{ t('auth.login') }}
        </el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()

const roleText = computed(() => {
  return authStore.user?.role === 'volunteer' ? t('profile.volunteer') : t('profile.attendee')
})

const stats = computed(() => {
  const user = authStore.user
  if (user?.role === 'volunteer') {
    return [
      { value: user.stats?.attended || 0, label: t('profile.stats.attended') },
      { value: user.stats?.certificates || 0, label: t('profile.stats.certificates') },
      { value: user.stats?.serviceHours || 0, label: t('profile.stats.serviceHours') + 'h' },
    ]
  }
  return [
    { value: user?.stats?.attended || 0, label: t('profile.stats.attended') },
    { value: user?.stats?.certificates || 0, label: t('profile.stats.certificates') },
    { value: user?.stats?.points || 0, label: t('profile.stats.points') },
  ]
})

const shortcuts = computed(() => {
  if (authStore.user?.role === 'volunteer') {
    return [
      { icon: '⌖', label: 'profile.checkIn', path: '/checkin' },
      { icon: '❍', label: 'profile.recruitment', path: '/volunteer' },
      { icon: '⚒', label: 'profile.tasks', path: '/tasks' },
      { icon: '✺', label: 'profile.training', path: '/training' },
    ]
  }
  return [
    { icon: '◇', label: 'profile.myTickets', path: '/tickets' },
    { icon: '⌖', label: 'profile.checkIn', path: '/checkin' },
    { icon: '✦', label: 'profile.certificates', path: '#' },
    { icon: '⚯', label: 'profile.points', path: '#' },
  ]
})

const menuItems = computed(() => {
  const switchRole = authStore.user?.role === 'volunteer'
    ? 'profile.menu.switchToAttendee'
    : 'profile.menu.switchToVolunteer'

  return [
    { label: switchRole, action: 'switchRole' },
    { label: 'profile.menu.myRegistrations', action: 'registrations' },
    { label: 'profile.menu.myApplications', action: 'applications' },
    { label: 'profile.menu.messageCenter', action: 'messages' },
    { label: 'profile.menu.helpFeedback', action: 'help' },
    { label: 'profile.menu.settings', action: 'settings' },
  ]
})

const handleShortcut = (path: string) => {
  if (path === '#') {
    ElMessage.info(t('common.developingHint'))
  } else {
    router.push(path)
  }
}

const handleMenuItem = (action: string) => {
  if (action === 'switchRole') {
    const newRole = authStore.user?.role === 'volunteer' ? 'attendee' : 'volunteer'
    authStore.switchRole(newRole)
    ElMessage.success(t('profile.switchRole') + ' -> ' + (newRole === 'volunteer' ? t('profile.volunteer') : t('profile.attendee')))
  } else if (action === 'registrations') {
    router.push('/my-registrations')
  } else if (action === 'applications') {
    router.push('/my-applications')
  } else {
    ElMessage.info(t('common.developingHint'))
  }
}
</script>
