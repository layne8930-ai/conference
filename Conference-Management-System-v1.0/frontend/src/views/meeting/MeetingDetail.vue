<template>
  <div class="max-w-4xl mx-auto">
    <!-- Hero Image -->
    <div class="relative h-64 md:h-80 overflow-hidden">
      <img src="@/assets/images/haoooooo-starry-sky-2682559.jpg" alt="Conference"
        class="absolute inset-0 w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
      <div class="absolute bottom-0 left-0 right-0 p-6 text-paper">
        <div class="font-mono text-xs tracking-[0.3em] uppercase opacity-80 mb-2">Cover Story</div>
        <h1 class="font-display text-3xl md:text-4xl leading-tight">{{ conference?.title }}</h1>
      </div>
      <button @click="router.back()"
        class="absolute top-4 left-4 text-paper bg-ink/40 rounded-full w-9 h-9 flex items-center justify-center backdrop-blur">‹</button>
    </div>

    <div v-if="loading" class="flex justify-center py-20"><el-icon class="is-loading text-2xl"><Loading /></el-icon></div>

    <div v-else-if="conference" class="px-4 md:px-6 py-6">
      <!-- Meta Row -->
      <div class="flex justify-between text-xs font-mono text-ink-soft dark:text-paper/60 border-b border-rule dark:border-paper/20 pb-4 mb-6">
        <span>{{ formatDate(conference.startDate) }}</span>
        <span>{{ conference.location }}</span>
        <span>{{ conference.registrationCount ?? 0 }} / {{ conference.maxAttendees }}</span>
      </div>

      <!-- Description -->
      <div class="mb-8" v-if="conference.description">
        <div class="font-mono text-xs tracking-[0.3em] uppercase text-accent mb-2">About</div>
        <p class="font-serif text-base leading-8 text-ink dark:text-paper">{{ conference.description }}</p>
      </div>

      <!-- Agenda -->
      <div v-if="agendaItems.length">
        <div class="border-t border-b border-rule dark:border-paper/20 py-2 mb-4 flex items-baseline gap-3">
          <span class="font-mono text-xs tracking-[0.35em] uppercase text-accent">Agenda</span>
          <span class="font-display text-xl text-ink dark:text-paper">{{ t('meeting.agenda') }}</span>
        </div>
        <ol class="space-y-0 mb-8">
          <li v-for="item in agendaItems" :key="item.time"
            class="flex gap-4 border-b border-rule dark:border-paper/20 py-3">
            <span class="font-mono text-xs text-accent w-14 pt-0.5 flex-shrink-0">{{ item.time }}</span>
            <div>
              <div class="font-serif text-base text-ink dark:text-paper">{{ item.title }}</div>
              <div class="text-xs text-ink-soft dark:text-paper/50 mt-0.5">{{ item.speaker }}</div>
            </div>
          </li>
        </ol>
      </div>

      <!-- Speakers -->
      <div v-if="speakerList.length">
        <div class="border-t border-b border-rule dark:border-paper/20 py-2 mb-4 flex items-baseline gap-3">
          <span class="font-mono text-xs tracking-[0.35em] uppercase text-accent">Speakers</span>
          <span class="font-display text-xl text-ink dark:text-paper">{{ t('meeting.speakers') }}</span>
        </div>
        <div class="grid grid-cols-3 md:grid-cols-6 gap-4 mb-8">
          <div v-for="(speaker, i) in speakerList" :key="speaker" class="text-center">
            <div class="aspect-square w-full mb-2"
              :style="{ background: `linear-gradient(135deg, hsl(${210 + i * 8} 45% 30%), hsl(${210 + i * 8} 55% 60%))` }" />
            <div class="font-serif text-sm text-ink dark:text-paper">{{ speaker }}</div>
            <div class="text-xs text-ink-soft font-mono">SPEAKER</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sticky Footer CTA -->
    <div class="sticky bottom-16 bg-paper dark:bg-ink border-t border-ink dark:border-paper/30 px-4 py-3 flex gap-3">
      <el-button @click="router.push('/volunteer')">查看志愿者</el-button>
      <el-button type="primary" class="flex-1" :loading="registering" @click="handleRegister">
        {{ isRegistered ? '取消报名' : t('meeting.registerNow') }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { getConference, registerConference, cancelRegistration, getMyRegistrations } from '@/api/conference'
import type { Conference } from '@/api/conference'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const authStore = useAuthStore()

const conference = ref<Conference | null>(null)
const loading = ref(false)
const registering = ref(false)
const isRegistered = ref(false)

const formatDate = (d: string) => new Date(d).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })

// 解析 JSON 字符串字段
const agendaItems = computed<{ time: string; title: string; speaker: string }[]>(() => {
  try { return conference.value?.agenda ? JSON.parse(conference.value.agenda) : [] } catch { return [] }
})
const speakerList = computed<string[]>(() => {
  try { return conference.value?.speakers ? JSON.parse(conference.value.speakers) : [] } catch { return [] }
})

onMounted(async () => {
  loading.value = true
  try {
    const id = Number(route.params.id)
    const [conf] = await Promise.all([
      getConference(id),
      authStore.isLoggedIn
        ? getMyRegistrations().then(regs => { isRegistered.value = regs.some(r => r.conferenceId === id) })
        : Promise.resolve(),
    ])
    conference.value = conf
  } finally {
    loading.value = false
  }
})

const handleRegister = async () => {
  if (!authStore.isLoggedIn) { router.push('/login'); return }
  const id = Number(route.params.id)
  registering.value = true
  try {
    if (isRegistered.value) {
      await cancelRegistration(id)
      isRegistered.value = false
      ElMessage.success('已取消报名')
    } else {
      await registerConference(id)
      isRegistered.value = true
      ElMessage.success('报名成功！')
    }
  } finally {
    registering.value = false
  }
}
</script>
