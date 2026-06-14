<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <h2 class="font-display text-2xl text-ink dark:text-paper mb-6">我的申请</h2>
    <div v-loading="loading" class="min-h-[200px]">
      <div v-for="app in applications" :key="app.id"
        class="border-b border-rule dark:border-paper/20 py-4 flex justify-between items-start">
        <div>
          <div class="font-serif text-base text-ink dark:text-paper">{{ app.position.title }}</div>
          <div class="text-xs font-mono text-ink-soft dark:text-paper/50 mt-1">
            {{ app.position.conference?.title }}
          </div>
          <div class="text-xs font-mono text-ink-soft mt-1">{{ formatDate(app.appliedAt) }}</div>
        </div>
        <el-tag size="small"
          :type="app.status === 'approved' ? 'success' : app.status === 'rejected' ? 'danger' : 'warning'"
          effect="plain">
          {{ statusLabel(app.status) }}
        </el-tag>
      </div>
      <el-empty v-if="!loading && applications.length === 0" description="暂无申请记录">
        <el-button type="primary" @click="router.push('/volunteer')">浏览岗位</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getMyApplications } from '@/api/volunteer'
import type { Application } from '@/api/volunteer'

const router = useRouter()
const applications = ref<Application[]>([])
const loading = ref(false)

const formatDate = (d: string) => new Date(d).toLocaleDateString('zh-CN')
const statusLabel = (s: string) => ({ pending: '审核中', approved: '已通过', rejected: '已拒绝' }[s] || s)

onMounted(async () => {
  loading.value = true
  try { applications.value = await getMyApplications() } finally { loading.value = false }
})
</script>
