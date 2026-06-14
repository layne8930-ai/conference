<template>
  <div class="min-h-screen bg-paper dark:bg-ink transition-colors duration-300">
    <!-- Header -->
    <header class="sticky top-0 z-50 bg-paper/95 dark:bg-ink/95 backdrop-blur border-b border-rule shadow-sm">
      <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h1 class="font-display text-2xl text-ink dark:text-paper">
            {{ t('common.appName') }}
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <!-- Language Toggle -->
          <el-button
            circle
            @click="localeStore.toggleLocale()"
            :icon="localeStore.locale === 'zh-CN' ? 'Globe' : 'Globe'"
            size="small"
          >
            {{ localeStore.locale === 'zh-CN' ? 'EN' : '中' }}
          </el-button>

          <!-- Theme Toggle -->
          <el-button
            circle
            @click="themeStore.toggleTheme()"
            :icon="themeStore.isDark ? 'Sunny' : 'Moon'"
            size="small"
          />

          <!-- User Menu -->
          <el-dropdown v-if="authStore.isLoggedIn" @command="handleCommand">
            <el-avatar :size="32" class="cursor-pointer">
              {{ authStore.user?.nickname?.charAt(0) || 'U' }}
            </el-avatar>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">{{ t('profile.title') }}</el-dropdown-item>
                <el-dropdown-item command="settings">{{ t('settings.title') }}</el-dropdown-item>
                <el-dropdown-item divided command="logout">{{ t('auth.logout') }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button v-else type="primary" @click="router.push('/login')">
            {{ t('auth.login') }}
          </el-button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="pb-20">
      <router-view />
    </main>

    <!-- Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 bg-paper dark:bg-ink border-t border-rule shadow-lg z-40">
      <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-around">
        <button
          v-for="item in navItems"
          :key="item.path"
          @click="router.push(item.path)"
          :class="[
            'flex flex-col items-center gap-1 px-6 py-2 rounded-lg transition-colors',
            isActive(item.path)
              ? 'text-accent bg-accent/10'
              : 'text-ink-soft dark:text-paper/60 hover:text-ink dark:hover:text-paper'
          ]"
        >
          <component :is="item.icon" class="w-6 h-6" />
          <span class="text-xs font-mono tracking-wider uppercase">{{ t(item.label) }}</span>
        </button>
      </div>
    </nav>

    <!-- AI 助手悬浮球（底部导航上方） -->
    <AIAssistant role="user" />
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { useLocaleStore } from '@/stores/locale'
import { Calendar, Trophy, User } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import AIAssistant from '@/components/common/AIAssistant.vue'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const localeStore = useLocaleStore()

const navItems = [
  { path: '/meetings', label: 'nav.meeting', icon: Calendar },
  { path: '/volunteer', label: 'nav.volunteer', icon: Trophy },
  { path: '/profile', label: 'nav.profile', icon: User },
]

const isActive = (path: string) => {
  return route.path.startsWith(path)
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    authStore.logout()
    ElMessage.success(t('auth.logout'))
    router.push('/login')
  } else if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'settings') {
    ElMessage.info(t('common.developingHint'))
  }
}
</script>
