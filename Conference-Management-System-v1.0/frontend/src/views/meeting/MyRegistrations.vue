<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <h2 class="font-display text-2xl text-ink dark:text-paper mb-6">我的报名</h2>
    <div v-loading="loading" class="min-h-[200px]">
      <div v-for="reg in registrations" :key="reg.id"
        class="border-b border-rule dark:border-paper/20 py-4 flex justify-between items-start gap-4">
        <div class="flex-1 min-w-0">
          <div class="font-serif text-base text-ink dark:text-paper">{{ reg.conference.title }}</div>
          <div class="text-xs font-mono text-ink-soft dark:text-paper/50 mt-1">
            {{ formatDate(reg.conference.startDate) }} · {{ reg.conference.location }}
          </div>
          <div class="text-xs font-mono text-accent mt-1">票号：{{ reg.ticketNumber }}</div>
          <div v-if="reg.checkedIn" class="text-xs font-mono text-green-500 mt-1">
            ✓ 已签到 {{ reg.checkedInAt ? formatDate(reg.checkedInAt) : '' }}
          </div>
        </div>
        <div class="flex flex-col items-end gap-2 flex-shrink-0">
          <el-tag size="small" :type="reg.status === 'confirmed' ? 'success' : 'info'" effect="plain">
            {{ reg.status === 'confirmed' ? '已确认' : reg.status }}
          </el-tag>
          <el-button size="small" type="primary" link @click="showQRCode(reg)">签到二维码</el-button>
          <el-button size="small" @click="handleCancel(reg.conferenceId)">取消报名</el-button>
        </div>
      </div>
      <el-empty v-if="!loading && registrations.length === 0" description="暂无报名记录">
        <el-button type="primary" @click="router.push('/meetings')">浏览会议</el-button>
      </el-empty>
    </div>

    <!-- 二维码弹窗 -->
    <el-dialog v-model="qrVisible" title="签到二维码" width="360px" align-center>
      <div class="flex flex-col items-center gap-4 py-2">
        <canvas ref="qrCanvas" />
        <p class="text-sm text-ink-soft dark:text-paper/60 text-center">
          请保存此二维码，会议现场签到时出示
        </p>
        <p class="text-xs text-ink-soft font-mono">票号：{{ currentTicket?.ticketNumber }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getMyRegistrations, cancelRegistration } from '@/api/conference'
import type { Registration } from '@/api/conference'
import QRCode from 'qrcode'

const router = useRouter()
const registrations = ref<Registration[]>([])
const loading = ref(false)
const qrVisible = ref(false)
const qrCanvas = ref<HTMLCanvasElement | null>(null)
const currentTicket = ref<Registration | null>(null)

const formatDate = (d: string) => new Date(d).toLocaleDateString('zh-CN')

onMounted(async () => {
  loading.value = true
  try { registrations.value = await getMyRegistrations() } finally { loading.value = false }
})

const showQRCode = async (reg: Registration) => {
  currentTicket.value = reg
  qrVisible.value = true
  await nextTick()
  if (qrCanvas.value && reg.checkinUrl) {
    await QRCode.toCanvas(qrCanvas.value, reg.checkinUrl, { width: 220, errorCorrectionLevel: 'H' })
  }
}

const handleCancel = async (conferenceId: number) => {
  await cancelRegistration(conferenceId)
  registrations.value = registrations.value.filter(r => r.conferenceId !== conferenceId)
  ElMessage.success('已取消报名')
}
</script>
