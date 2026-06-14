<template>
  <div class="max-w-lg mx-auto">
    <h2 class="text-xl font-bold text-gray-800 mb-4">签到管理</h2>
    <el-card class="mb-4">
      <template #header><span class="font-medium">手动输入票号签到</span></template>
      <div class="flex gap-3">
        <el-input v-model="ticketInput" placeholder="输入票号 TICKET_xxx" clearable
          @keyup.enter="handleCheckin" style="flex: 1" />
        <el-button type="primary" :loading="loading" @click="handleCheckin">签到</el-button>
      </div>
    </el-card>

    <!-- 签到结果 -->
    <el-card v-if="result">
      <div class="text-center py-4">
        <el-icon :size="48" :color="result.checkedIn ? '#67c23a' : '#f56c6c'">
          <CircleCheck v-if="result.checkedIn" />
          <CircleClose v-else />
        </el-icon>
        <div class="text-lg font-bold mt-3">
          {{ result.checkedIn ? '✅ 签到成功' : '❌ 签到失败' }}
        </div>
        <div class="text-gray-600 mt-2">参会者：{{ result.userName }}</div>
        <div class="text-gray-600">会议：{{ result.conferenceTitle }}</div>
        <div v-if="result.checkedInAt" class="text-gray-400 text-sm mt-1">
          签到时间：{{ fmt(result.checkedInAt) }}
        </div>
      </div>
    </el-card>

    <!-- 历史记录 -->
    <el-card class="mt-4" v-if="history.length">
      <template #header><span class="font-medium">本次签到记录</span></template>
      <el-table :data="history" size="small">
        <el-table-column prop="userName" label="用户" />
        <el-table-column prop="conferenceTitle" label="会议" />
        <el-table-column label="时间">
          <template #default="{ row }">{{ row.checkedInAt ? fmt(row.checkedInAt) : '—' }}</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CircleCheck, CircleClose } from '@element-plus/icons-vue'
import { manualCheckin } from '@/api/checkin'
import type { CheckinResult } from '@/types'

const ticketInput = ref('')
const loading = ref(false)
const result = ref<CheckinResult | null>(null)
const history = ref<CheckinResult[]>([])

const fmt = (d: string) => new Date(d).toLocaleString('zh-CN')

const handleCheckin = async () => {
  if (!ticketInput.value.trim()) { ElMessage.warning('请输入票号'); return }
  loading.value = true
  try {
    const data = await manualCheckin(ticketInput.value.trim()) as any
    result.value = data
    if (data.checkedIn) {
      history.value.unshift(data)
      ElMessage.success('签到成功')
    } else {
      ElMessage.warning('该票已签到')
    }
    ticketInput.value = ''
  } finally {
    loading.value = false
  }
}
</script>
