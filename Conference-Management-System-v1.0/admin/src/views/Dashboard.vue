<template>
  <div v-loading="loading">
    <h2 class="text-xl font-bold text-gray-800 mb-4">仪表盘</h2>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="mb-6">
      <el-col :span="6" v-for="card in cards" :key="card.label">
        <el-card shadow="hover">
          <div class="flex items-center gap-4">
            <el-icon :size="36" :color="card.color"><component :is="card.icon" /></el-icon>
            <div>
              <div class="text-2xl font-bold text-gray-800">{{ card.value }}</div>
              <div class="text-sm text-gray-500">{{ card.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近报名 -->
    <el-card>
      <template #header><span class="font-medium">最近报名记录</span></template>
      <el-table :data="recent" stripe>
        <el-table-column prop="user.username" label="用户" />
        <el-table-column prop="conference.title" label="会议" />
        <el-table-column prop="ticketNumber" label="票号" width="240" />
        <el-table-column label="报名时间" width="180">
          <template #default="{ row }">{{ formatDate(row.registeredAt) }}</template>
        </el-table-column>
        <el-table-column label="签到" width="80">
          <template #default="{ row }">
            <el-tag :type="row.checkedIn ? 'success' : 'info'" size="small">
              {{ row.checkedIn ? '已签到' : '未签到' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getDashboard } from '@/api/conference'
import { Calendar, Tickets, Avatar, Checked } from '@element-plus/icons-vue'

const loading = ref(false)
const stats = ref({ conferences: 0, registrations: 0, applications: 0, todayCheckins: 0 })
const recent = ref<any[]>([])

const cards = computed(() => [
  { label: '会议总数', value: stats.value.conferences, icon: Calendar, color: '#409eff' },
  { label: '总报名数', value: stats.value.registrations, icon: Tickets, color: '#67c23a' },
  { label: '志愿者申请', value: stats.value.applications, icon: Avatar, color: '#e6a23c' },
  { label: '今日签到', value: stats.value.todayCheckins, icon: Checked, color: '#f56c6c' },
])

const formatDate = (d: string) => new Date(d).toLocaleString('zh-CN')

onMounted(async () => {
  loading.value = true
  try {
    const data: any = await getDashboard()
    stats.value = data
    recent.value = data.recent || []
  } finally {
    loading.value = false
  }
})
</script>
