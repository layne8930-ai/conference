<template>
  <div>
    <div class="flex items-center gap-3 mb-4">
      <el-button :icon="ArrowLeft" @click="router.back()" />
      <h2 class="text-xl font-bold text-gray-800">志愿者申请审批</h2>
    </div>
    <el-card>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="user.username" label="申请人" width="180" />
        <el-table-column label="申请时间" width="180">
          <template #default="{ row }">{{ fmt(row.appliedAt) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'approved' ? 'success' : row.status === 'rejected' ? 'danger' : 'warning'" size="small">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="success" :disabled="row.status === 'approved'" @click="handleApprove(row)">通过</el-button>
            <el-button size="small" type="danger" :disabled="row.status === 'rejected'" @click="handleReject(row)">拒绝</el-button>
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
import { getPositionApplications, approveApplication, rejectApplication } from '@/api/volunteer'
import type { Application } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<Application[]>([])
const loading = ref(false)

const fmt = (d: string) => new Date(d).toLocaleString('zh-CN')
const statusLabel = (s: string) => ({ pending: '待审核', approved: '已通过', rejected: '已拒绝' }[s] || s)

const load = async () => {
  loading.value = true
  try { list.value = await getPositionApplications(Number(route.params.id)) as any }
  finally { loading.value = false }
}

const handleApprove = async (row: Application) => {
  await approveApplication(row.id)
  row.status = 'approved'
  ElMessage.success('已通过')
}

const handleReject = async (row: Application) => {
  await rejectApplication(row.id)
  row.status = 'rejected'
  ElMessage.success('已拒绝')
}

onMounted(load)
</script>
