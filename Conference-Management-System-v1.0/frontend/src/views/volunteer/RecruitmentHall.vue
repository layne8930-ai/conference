<template>
  <div class="max-w-7xl mx-auto">
    <!-- Hero Banner -->
    <div class="relative h-64 overflow-hidden">
      <img src="@/assets/images/kim_r_hunter-airplane-5645875.jpg" alt="Volunteer Hero"
        class="absolute inset-0 w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/40 to-ink/90" />
      <div class="absolute bottom-0 left-0 right-0 p-8 text-paper">
        <div class="max-w-4xl">
          <div class="font-mono text-xs tracking-[0.35em] uppercase opacity-80 mb-2">Volunteer · Call</div>
          <h1 class="font-display text-4xl md:text-5xl leading-tight">{{ t('volunteer.recruitment') }}</h1>
          <p class="mt-3 font-serif text-sm italic opacity-80">{{ t('volunteer.recruitmentDesc') }}</p>
        </div>
      </div>
    </div>

    <div class="max-w-4xl mx-auto px-4 py-8">
      <!-- Post List -->
      <div v-loading="loading" class="space-y-6 min-h-[200px]">
        <div v-for="post in positions" :key="post.id"
          @click="router.push(`/volunteer/${post.id}`)"
          class="border-b border-rule dark:border-paper/20 pb-6 cursor-pointer group">
          <div class="flex justify-between text-xs font-mono tracking-widest uppercase mb-2">
            <span :class="post.currentCount >= post.maxCount ? 'text-ink-soft' : 'text-accent'">
              {{ post.currentCount >= post.maxCount ? '已满' : '招募中' }}
            </span>
            <span class="text-ink-soft dark:text-paper/50">{{ post.conference?.title }}</span>
          </div>
          <h3 class="font-display text-xl text-ink dark:text-paper leading-tight group-hover:text-accent transition-colors">
            {{ post.title }}
          </h3>
          <div class="text-xs text-ink-soft dark:text-paper/50 font-mono mt-2">
            需要 {{ post.maxCount }} 人 · 已报 {{ post.currentCount }}
          </div>
          <div class="text-sm text-ink-soft dark:text-paper/60 mt-2 line-clamp-2" v-if="post.description">
            {{ post.description }}
          </div>
        </div>
        <el-empty v-if="!loading && positions.length === 0" description="暂无招募岗位" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getPositions } from '@/api/volunteer'
import type { VolunteerPosition } from '@/api/volunteer'

const router = useRouter()
const { t } = useI18n()
const positions = ref<VolunteerPosition[]>([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    positions.value = await getPositions()
  } catch {
    positions.value = []
  } finally {
    loading.value = false
  }
})
</script>
