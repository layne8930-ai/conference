<template>
  <div>
    <h2 class="text-xl font-bold text-gray-800 mb-4">{{ isEdit ? '编辑岗位' : '新建岗位' }}</h2>
    <el-card v-loading="loading">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" style="max-width: 600px">
        <el-form-item label="所属会议" prop="conferenceId">
          <el-select v-model="form.conferenceId" placeholder="选择会议" filterable>
            <el-option v-for="c in conferences" :key="c.id" :label="c.title" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="岗位名" prop="title">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="要求">
          <el-input v-model="form.requirements" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="人数上限" prop="maxCount">
          <el-input-number v-model="form.maxCount" :min="1" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
          <el-button @click="router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getConferences } from '@/api/conference'
import { createPosition, updatePosition, getPositions } from '@/api/volunteer'

const route = useRoute()
const router = useRouter()
const formRef = ref()
const loading = ref(false)
const submitting = ref(false)
const conferences = ref<any[]>([])
const id = computed(() => Number(route.params.id))
const isEdit = computed(() => !!route.params.id)
const form = reactive({ conferenceId: 0, title: '', description: '', requirements: '', maxCount: 5 })
const rules = {
  conferenceId: [{ required: true, message: '请选择会议', trigger: 'change' }],
  title: [{ required: true, message: '请输入岗位名', trigger: 'blur' }],
  maxCount: [{ required: true, message: '请填写人数', trigger: 'blur' }],
}

onMounted(async () => {
  const res: any = await getConferences({ size: 100 })
  conferences.value = res?.list || []
  if (isEdit.value) {
    loading.value = true
    try {
      const all: any = await getPositions()
      const pos = all.find((p: any) => p.id === id.value)
      if (pos) Object.assign(form, { conferenceId: pos.conferenceId, title: pos.title, description: pos.description || '', requirements: pos.requirements || '', maxCount: pos.maxCount })
    } finally { loading.value = false }
  }
})

const handleSubmit = async () => {
  await formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return
    submitting.value = true
    try {
      if (isEdit.value) await updatePosition(id.value, form)
      else await createPosition(form)
      ElMessage.success('保存成功')
      router.push('/volunteers')
    } finally { submitting.value = false }
  })
}
</script>
