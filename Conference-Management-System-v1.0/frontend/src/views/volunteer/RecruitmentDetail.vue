<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <button @click="router.back()" class="mb-4 text-ink-soft dark:text-paper/60 hover:text-accent">
      ‹ {{ t('common.back') }}
    </button>

    <div v-if="loading" class="flex justify-center py-20"><el-icon class="is-loading text-2xl"><Loading /></el-icon></div>

    <div v-else-if="position">
      <div class="mb-6">
        <div class="font-mono text-xs tracking-[0.3em] uppercase text-accent mb-2">
          CALL · {{ position.conference?.title }}
        </div>
        <h1 class="font-display text-3xl text-ink dark:text-paper leading-tight">{{ position.title }}</h1>
      </div>

      <div class="mb-6">
        <div class="h-2 bg-muted dark:bg-paper/10 rounded">
          <div class="h-full bg-accent rounded" :style="{ width: progress + '%' }" />
        </div>
        <div class="mt-1 flex justify-between text-xs font-mono text-ink-soft dark:text-paper/50">
          <span>已报名 {{ position.currentCount }} / {{ position.maxCount }}</span>
          <span>{{ position.currentCount >= position.maxCount ? '已满员' : '招募中' }}</span>
        </div>
      </div>

      <div class="border-t border-b border-rule dark:border-paper/20 py-2 mb-4 flex items-baseline gap-3">
        <span class="font-mono text-xs tracking-[0.35em] uppercase text-accent">Brief</span>
        <span class="font-display text-xl text-ink dark:text-paper">{{ t('volunteer.jobDescription') }}</span>
      </div>
      <div class="font-serif text-base leading-8 text-ink dark:text-paper mb-6">
        {{ position.description || '暂无岗位描述' }}
      </div>

      <div v-if="position.requirements">
        <div class="border-t border-b border-rule dark:border-paper/20 py-2 mb-4 flex items-baseline gap-3">
          <span class="font-mono text-xs tracking-[0.35em] uppercase text-accent">Requirements</span>
          <span class="font-display text-xl text-ink dark:text-paper">{{ t('volunteer.requirements') }}</span>
        </div>
        <div class="text-sm text-ink dark:text-paper mb-20 whitespace-pre-line">{{ position.requirements }}</div>
      </div>

      <div class="fixed bottom-16 left-0 right-0 bg-paper dark:bg-ink border-t border-ink dark:border-paper/30 px-4 py-3 flex gap-3">
        <el-button type="primary" class="flex-1" :loading="applying"
          :disabled="position.currentCount >= position.maxCount" @click="handleApply">
          {{ position.currentCount >= position.maxCount ? '已满员' : t('volunteer.applyNow') }}
        </el-button>
      </div>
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
import { getPosition, applyPosition } from '@/api/volunteer'
import type { VolunteerPosition } from '@/api/volunteer'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const authStore = useAuthStore()

const position = ref<VolunteerPosition | null>(null)
const loading = ref(false)
const applying = ref(false)

const progress = computed(() => {
  if (!position.value || !position.value.maxCount) return 0
  return Math.min(100, Math.round((position.value.currentCount / position.value.maxCount) * 100))
})

onMounted(async () => {
  loading.value = true
  try {
    position.value = await getPosition(Number(route.params.id))
  } finally {
    loading.value = false
  }
})

const handleApply = async () => {
  if (!authStore.isLoggedIn) { router.push('/login'); return }
  applying.value = true
  try {
    await applyPosition(Number(route.params.id))
    ElMessage.success('申请提交成功！')
    if (position.value) position.value.currentCount++
  } finally {
    applying.value = false
  }
}
</script>
