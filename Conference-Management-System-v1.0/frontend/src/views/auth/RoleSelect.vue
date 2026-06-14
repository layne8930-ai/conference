<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
    <div class="w-full max-w-lg">
      <div class="text-center mb-8">
        <div class="font-mono text-xs tracking-[0.35em] uppercase text-accent mb-2">Choose your role</div>
        <h1 class="font-display text-4xl text-ink dark:text-paper mt-2">
          您是以何种身份<br /><em class="text-accent">加入本届会议？</em>
        </h1>
        <p class="text-sm text-ink-soft dark:text-paper/60 mt-3">可随时在「我的」中切换</p>
      </div>

      <div class="space-y-4">
        <div
          class="group border border-ink dark:border-paper/40 p-6 cursor-pointer hover:bg-ink dark:hover:bg-paper hover:text-paper dark:hover:text-ink transition-all duration-200"
          @click="selectRole('attendee')"
        >
          <div class="flex items-center justify-between">
            <div>
              <div class="font-mono text-xs tracking-[0.3em] uppercase text-accent group-hover:text-paper dark:group-hover:text-accent">01 / Attendee</div>
              <div class="font-display text-2xl mt-1 text-ink dark:text-paper group-hover:text-paper dark:group-hover:text-ink">我是参会者</div>
            </div>
            <span class="font-display text-3xl text-ink dark:text-paper group-hover:text-paper dark:group-hover:text-ink">→</span>
          </div>
          <p class="mt-3 font-serif text-sm text-ink-soft dark:text-paper/60 group-hover:text-paper/80 italic">
            来听讲、学习、获取证书与积分。
          </p>
        </div>

        <div
          class="group border border-ink dark:border-paper/40 p-6 cursor-pointer hover:bg-ink dark:hover:bg-paper hover:text-paper transition-all duration-200"
          @click="selectRole('volunteer')"
        >
          <div class="flex items-center justify-between">
            <div>
              <div class="font-mono text-xs tracking-[0.3em] uppercase text-accent group-hover:text-paper dark:group-hover:text-accent">02 / Volunteer</div>
              <div class="font-display text-2xl mt-1 text-ink dark:text-paper group-hover:text-paper dark:group-hover:text-ink">我是志愿者</div>
            </div>
            <span class="font-display text-3xl text-ink dark:text-paper group-hover:text-paper dark:group-hover:text-ink">→</span>
          </div>
          <p class="mt-3 font-serif text-sm text-ink-soft dark:text-paper/60 group-hover:text-paper/80 italic">
            来服务、积累经验、赚取积分与推荐信。
          </p>
        </div>

        <div
          class="border border-rule dark:border-paper/20 p-5 text-center cursor-pointer hover:bg-muted dark:hover:bg-paper/10 transition-colors"
          @click="router.push('/meeting')"
        >
          <div class="font-mono text-xs tracking-[0.3em] uppercase text-ink-soft">03 / Guest</div>
          <div class="font-serif text-base mt-1 text-ink dark:text-paper">我只是逛逛</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const selectRole = (role: 'attendee' | 'volunteer') => {
  authStore.switchRole(role)
  router.push('/meeting')
}
</script>
