<template>
  <div>
    <h2 class="text-xl font-bold text-gray-800 mb-4">用户管理</h2>
    <el-card>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="用户名" width="160" />
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column label="角色" width="160">
          <template #default="{ row }">
            <el-select v-model="row.role" size="small" @change="(v: string) => handleChangeRole(row, v)">
              <el-option label="普通用户" value="user" />
              <el-option label="参会者" value="attendee" />
              <el-option label="志愿者" value="volunteer" />
              <el-option label="管理员" value="admin" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="注册时间" width="180">
          <template #default="{ row }">{{ fmt(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleResetPassword(row)">重置密码</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUsers, updateUserRole, resetUserPassword } from '@/api/user'
import type { AdminUser } from '@/types'

const list = ref<AdminUser[]>([])
const loading = ref(false)

const fmt = (d?: string) => d ? new Date(d).toLocaleString('zh-CN') : '—'

const load = async () => {
  loading.value = true
  try { list.value = await getUsers() as any }
  finally { loading.value = false }
}

const handleChangeRole = async (row: AdminUser, role: string) => {
  await updateUserRole(row.id, role)
  ElMessage.success(`${row.username} 角色已改为 ${role}`)
}

const handleResetPassword = async (row: AdminUser) => {
  await ElMessageBox.confirm(`重置 ${row.username} 的密码为 123456 ?`, '提示', { type: 'warning' })
  await resetUserPassword(row.id)
  ElMessage.success('密码已重置为 123456')
}

onMounted(load)
</script>
