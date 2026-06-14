<template>
  <div>
    <div class="flex items-center gap-3 mb-4">
      <el-button :icon="ArrowLeft" @click="router.back()" />
      <h2 class="text-xl font-bold text-gray-800">报名列表 — {{ conferenceTitle }}</h2>
    </div>
    <el-card>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="user.username" label="用户" width="140" />
        <el-table-column prop="ticketNumber" label="票号" min-width="200" />
        <el-table-column label="报名时间" width="180">
          <template #default="{ row }">{{ fmt(row.registeredAt) }}</template>
        </el-table-column>
        <el-table-column label="签到状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.checkedIn ? 'success' : 'info'" size="small">
              {{ row.checkedIn ? '已签到' : '未签到' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签到时间" width="180">
          <template #default="{ row }">{{ row.checkedInAt ? fmt(row.checkedInAt) : '—' }}</template>
        </el-table-column>
        <el-table-column label="手动签到" width="100" fixed="right">
          <template #default="{ row }">
            <el-button size="small" :disabled="row.checkedIn" @click="handleCheckin(row)">签到</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { getConferenceRegistrations } from '@/api/conference'
import { manualCheckin } from '@/api/checkin'
import type { Registration } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<Registration[]>([])
const loading = ref(false)
const conferenceTitle = ref('')

const fmt = (d: string) => new Date(d).toLocaleString('zh-CN')

onMounted(async () => {
  loading.value = true
  try {
    const id = Number(route.params.id)
    const data: any = await getConferenceRegistrations(id)
    list.value = data
    if (data[0]?.conference?.title) conferenceTitle.value = data[0].conference.title
  } finally {
    loading.value = false
  }
})

const handleCheckin = async (row: Registration) => {
  await manualCheckin(row.ticketNumber)
  row.checkedIn = true
  row.checkedInAt = new Date().toISOString()
  ElMessage.success('签到成功')
}
</script>
