<template>
  <div>
    <h2 class="text-xl font-bold text-gray-800 mb-4">{{ isEdit ? '编辑会议' : '新建会议' }}</h2>
    <el-card v-loading="loading">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" style="max-width: 700px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="地点" prop="location">
          <el-input v-model="form.location" />
        </el-form-item>
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker v-model="form.startDate" type="datetime" placeholder="选择开始时间" />
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker v-model="form.endDate" type="datetime" placeholder="选择结束时间" />
        </el-form-item>
        <el-form-item label="人数上限">
          <el-input-number v-model="form.maxAttendees" :min="1" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status">
            <el-option label="即将开始" value="upcoming" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-form-item>
        <el-form-item label="议程(JSON)">
          <el-input v-model="form.agenda" type="textarea" :rows="4"
            placeholder='[{"time":"09:00","title":"开幕","speaker":"嘉宾"}]' />
        </el-form-item>
        <el-form-item label="嘉宾(JSON)">
          <el-input v-model="form.speakers" type="textarea" :rows="2" placeholder='["张三","李四"]' />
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
import { getConference, createConference, updateConference } from '@/api/conference'

const route = useRoute()
const router = useRouter()
const formRef = ref()
const loading = ref(false)
const submitting = ref(false)

const id = computed(() => Number(route.params.id))
const isEdit = computed(() => !!route.params.id)

const form = reactive<any>({
  title: '', description: '', location: '',
  startDate: '', endDate: '', maxAttendees: 100, status: 'upcoming',
  agenda: '', speakers: '',
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  location: [{ required: true, message: '请输入地点', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
}

onMounted(async () => {
  if (isEdit.value) {
    loading.value = true
    try {
      const c: any = await getConference(id.value)
      Object.assign(form, {
        title: c.title, description: c.description || '', location: c.location,
        startDate: c.startDate, endDate: c.endDate, maxAttendees: c.maxAttendees || 100,
        status: c.status, agenda: c.agenda || '', speakers: c.speakers || '',
      })
    } finally {
      loading.value = false
    }
  }
})

const handleSubmit = async () => {
  await formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return
    submitting.value = true
    try {
      const payload = {
        ...form,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
        maxAttendees: Number(form.maxAttendees),
      }
      if (isEdit.value) await updateConference(id.value, payload)
      else await createConference(payload)
      ElMessage.success('保存成功')
      router.push('/conferences')
    } finally {
      submitting.value = false
    }
  })
}
</script>
