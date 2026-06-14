<template>
  <div class="min-h-screen flex items-center justify-center bg-paper dark:bg-ink px-4">
    <div class="text-center">
      <h1 class="text-7xl font-bold text-ink dark:text-paper">404</h1>
      <h2 class="mt-4 text-xl font-semibold text-ink dark:text-paper">页面未找到</h2>
      <p class="mt-2 text-sm text-ink-soft dark:text-paper/60">
        您访问的页面不存在或已被移动
      </p>
      <div class="mt-6">
        <el-button type="primary" @click="router.push('/')">
          返回首页
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>
