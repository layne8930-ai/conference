<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-800">会议管理</h2>
      <el-button type="primary" :icon="Plus" @click="router.push('/conferences/new')">新建会议</el-button>
    </div>

    <el-card>
      <div class="flex gap-3 mb-4">
        <el-input v-model="search" placeholder="搜索会议标题" clearable style="width: 240px" @input="onSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>

      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="title" label="标题" min-width="180" />
        <el-table-column prop="location" label="地点" min-width="140" />
        <el-table-column label="时间" width="180">
          <template #default="{ row }">{{ formatDate(row.startDate) }}</template>
        </el-table-column>
        <el-table-column label="报名/上限" width="110">
          <template #default="{ row }">{{ row.registrationCount ?? row.currentCount ?? 0 }} / {{ row.maxAttendees }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="router.push(`/conferences/${row.id}/registrations`)">报名</el-button>
            <el-button size="small" type="primary" @click="router.push(`/conferences/${row.id}/edit`)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="flex justify-end mt-4">
        <el-pagination v-model:current-page="page" :page-size="size" :total="total"
          layout="prev, pager, next" @current-change="load" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { getConferences, deleteConference } from '@/api/conference'
import type { Conference } from '@/types'

const router = useRouter()
const list = ref<Conference[]>([])
const loading = ref(false)
const search = ref('')
const page = ref(1)
const size = 10
const total = ref(0)
let timer: ReturnType<typeof setTimeout>

const formatDate = (d: string) => new Date(d).toLocaleString('zh-CN')
const statusLabel = (s: string) => ({ upcoming: '即将开始', ongoing: '进行中', ended: '已结束' }[s] || s)

const load = async () => {
  loading.value = true
  try {
    const res: any = await getConferences({ search: search.value, page: page.value, size })
    list.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

const onSearch = () => {
  clearTimeout(timer)
  timer = setTimeout(() => { page.value = 1; load() }, 400)
}

const handleDelete = async (row: Conference) => {
  await ElMessageBox.confirm(`确定删除会议「${row.title}」？相关报名记录将一并删除。`, '提示', { type: 'warning' })
  await deleteConference(row.id)
  ElMessage.success('删除成功')
  load()
}

onMounted(load)
</script>
