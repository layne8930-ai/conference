<template>
  <el-container class="h-screen">
    <!-- 侧边栏 -->
    <el-aside :width="collapsed ? '64px' : '200px'" class="transition-all duration-200 bg-gray-900">
      <div class="h-14 flex items-center justify-center border-b border-gray-700">
        <span v-if="!collapsed" class="text-white font-bold text-sm truncate px-2">会议管理后台</span>
        <el-icon v-else class="text-white text-lg"><Management /></el-icon>
      </div>
      <el-menu
        router
        :default-active="route.path"
        :collapse="collapsed"
        background-color="#111827"
        text-color="#9ca3af"
        active-text-color="#ffffff"
      >
        <el-menu-item index="/dashboard"><el-icon><DataBoard /></el-icon><span>仪表盘</span></el-menu-item>
        <el-menu-item index="/conferences"><el-icon><Calendar /></el-icon><span>会议管理</span></el-menu-item>
        <el-menu-item index="/volunteers"><el-icon><Avatar /></el-icon><span>志愿者岗位</span></el-menu-item>
        <el-menu-item index="/users"><el-icon><User /></el-icon><span>用户管理</span></el-menu-item>
        <el-menu-item index="/checkin"><el-icon><Checked /></el-icon><span>签到管理</span></el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <!-- 顶栏 -->
      <el-header class="flex items-center justify-between border-b bg-white px-4 h-14">
        <el-button :icon="Fold" circle size="small" @click="appStore.toggleSidebar()" />
        <el-dropdown @command="handleCommand">
          <span class="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
            <el-avatar :size="28">{{ authStore.user?.username?.[0]?.toUpperCase() }}</el-avatar>
            {{ authStore.user?.username }}
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="bg-gray-50 overflow-auto">
        <router-view />
      </el-main>
    </el-container>

    <!-- AI 助手悬浮球 -->
    <AIAssistant role="admin" />
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { Fold, ArrowDown, DataBoard, Calendar, Avatar, User, Checked, Management } from '@element-plus/icons-vue'
import AIAssistant from '@/components/common/AIAssistant.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()
const collapsed = computed(() => appStore.sidebarCollapsed)

const handleCommand = (cmd: string) => {
  if (cmd === 'logout') { authStore.logout(); router.push('/login') }
}
</script>
