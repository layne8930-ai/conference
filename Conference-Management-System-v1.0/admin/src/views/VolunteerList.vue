<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-800">志愿者岗位</h2>
      <el-button type="primary" :icon="Plus" @click="router.push('/volunteers/new')">新建岗位</el-button>
    </div>
    <el-card>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="title" label="岗位名" min-width="160" />
        <el-table-column prop="conference.title" label="所属会议" min-width="160" />
        <el-table-column label="人数" width="100">
          <template #default="{ row }">{{ row.currentCount }} / {{ row.maxCount }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="router.push(`/volunteers/${row.id}/applications`)">申请</el-button>
            <el-button size="small" type="primary" @click="router.push(`/volunteers/${row.id}/edit`)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getPositions, deletePosition } from '@/api/volunteer'
import type { VolunteerPosition } from '@/types'

const router = useRouter()
const list = ref<VolunteerPosition[]>([])
const loading = ref(false)

const load = async () => {
  loading.value = true
  try { list.value = await getPositions() as any }
  finally { loading.value = false }
}

const handleDelete = async (row: VolunteerPosition) => {
  await ElMessageBox.confirm(`确定删除岗位「${row.title}」？`, '提示', { type: 'warning' })
  await deletePosition(row.id)
  ElMessage.success('删除成功')
  load()
}

onMounted(load)
</script>
