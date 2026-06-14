<template>
  <div class="max-w-7xl mx-auto">
    <!-- Hero Banner -->
    <div class="relative h-96 overflow-hidden">
      <img
        src="@/assets/images/inmacus-architecture-908131.jpg"
        alt="Conference Hero"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/30 to-ink/80" />
      <div class="absolute bottom-0 left-0 right-0 p-8 text-paper">
        <div class="max-w-4xl">
          <div class="font-mono text-xs tracking-[0.35em] uppercase opacity-80 mb-2">
            Vol. XII · Issue 06
          </div>
          <h1 class="font-display text-5xl md:text-6xl leading-tight">
            智学会 <em class="text-blue-300">Quarterly</em>
          </h1>
          <p class="mt-3 font-serif text-sm italic opacity-80">
            {{ t('meeting.subtitle') }}
          </p>
        </div>
      </div>
    </div>

    <div class="max-w-4xl mx-auto px-4 py-8">
      <!-- Search Bar -->
      <el-input
        v-model="searchQuery"
        :placeholder="t('meeting.searchPlaceholder')"
        size="large"
        clearable
        class="mb-8"
        @input="onSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <!-- Section Title -->
      <div class="border-t border-b border-rule dark:border-paper/20 py-2 mb-6 flex items-baseline gap-3">
        <span class="font-mono text-xs tracking-[0.35em] uppercase text-accent">In this issue</span>
        <span class="font-display text-xl text-ink dark:text-paper">{{ t('meeting.recentMeetings') }}</span>
      </div>

      <!-- Conference List -->
      <div v-loading="loading" class="space-y-6 min-h-[200px]">
        <router-link
          v-for="conference in conferences"
          :key="conference.id"
          :to="`/meetings/${conference.id}`"
          class="flex gap-5 border-b border-rule dark:border-paper/20 pb-6 group"
        >
          <div class="w-28 h-36 flex-shrink-0 overflow-hidden">
            <div
              class="w-full h-full group-hover:scale-105 transition-transform duration-300"
              :style="{ background: coverGradient(conference.id) }"
            />
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-mono text-xs tracking-[0.25em] uppercase text-accent">
              {{ conference.status.toUpperCase() }} · No.{{ String(conference.id).padStart(2, '0') }}
            </div>
            <h4 class="font-display text-xl leading-tight text-ink dark:text-paper mt-1 group-hover:text-accent transition-colors">
              {{ conference.title }}
            </h4>
            <div class="mt-2 text-xs text-ink-soft dark:text-paper/50 font-mono">
              {{ formatDate(conference.startDate) }} — {{ conference.location }}
            </div>
            <div class="mt-2">
              <el-tag :type="conference.status === 'upcoming' ? 'primary' : 'info'" size="small" effect="plain">
                {{ statusLabel(conference.status) }}
              </el-tag>
            </div>
            <div class="mt-2 text-xs text-ink-soft dark:text-paper/50 font-mono" v-if="conference.maxAttendees">
              {{ conference.registrationCount ?? 0 }} / {{ conference.maxAttendees }}
            </div>
          </div>
        </router-link>
        <el-empty v-if="!loading && conferences.length === 0" description="暂无会议" />
      </div>

      <div class="flex justify-center mt-8" v-if="total > pageSize">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="loadConferences"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Search } from '@element-plus/icons-vue'
import { getConferences } from '@/api/conference'
import type { Conference } from '@/api/conference'

const { t } = useI18n()
const searchQuery = ref('')
const conferences = ref<Conference[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)

let searchTimer: ReturnType<typeof setTimeout>

const formatDate = (d: string) => new Date(d).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })

const statusLabel = (s: string) => {
  const map: Record<string, string> = { upcoming: '即将开始', ongoing: '进行中', ended: '已结束' }
  return map[s] || s
}

const coverGradient = (id: number) => {
  const gradients = [
    'linear-gradient(135deg,#0b1e3a 0%,#1f3a6b 55%,#3b82f6 100%)',
    'linear-gradient(135deg,#102a4c 0%,#2e5aa8 100%)',
    'linear-gradient(135deg,#14305c 0%,#4a7bd1 100%)',
    'linear-gradient(135deg,#1a237e 0%,#7986cb 100%)',
  ]
  return gradients[(id - 1) % gradients.length]
}

const loadConferences = async () => {
  loading.value = true
  try {
    const res = await getConferences({ search: searchQuery.value, page: page.value, size: pageSize })
    conferences.value = res.list
    total.value = res.total
  } catch {
    conferences.value = []
  } finally {
    loading.value = false
  }
}

const onSearch = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { page.value = 1; loadConferences() }, 400)
}

onMounted(loadConferences)
</script>
