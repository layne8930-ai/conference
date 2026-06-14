<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
    <div class="w-full max-w-md">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <div class="font-mono text-xs tracking-[0.35em] uppercase text-accent mb-2">Welcome</div>
        <h1 class="font-display text-4xl text-ink dark:text-paper mb-2">
          {{ t('auth.loginTitle') }}<br />
          <em class="text-accent">{{ t('auth.loginSubtitle') }}</em>
        </h1>
        <p class="text-sm text-ink-soft dark:text-paper/70 mt-4 leading-relaxed">
          {{ t('auth.loginDesc') }}
        </p>
      </div>

      <!-- Login Form -->
      <el-card class="shadow-2xl" :body-style="{ padding: '2rem' }">
        <el-form :model="loginForm" :rules="rules" ref="formRef" @submit.prevent="handleLogin">
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              :placeholder="t('auth.username')"
              size="large"
              clearable
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              :placeholder="t('auth.password')"
              size="large"
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item class="mb-4">
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleLogin"
              class="w-full font-mono tracking-widest"
            >
              {{ t('auth.campusLogin') }}
            </el-button>
          </el-form-item>

          <el-form-item class="mb-0">
            <el-button
              size="large"
              @click="handleWechatLogin"
              class="w-full font-mono tracking-widest"
            >
              ✺ {{ t('auth.wechatLogin') }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="text-center mt-6 space-y-3">
          <el-button link @click="router.push('/register')">
            {{ t('auth.register') }}
          </el-button>
          <div>
            <el-button link type="info" @click="router.push('/meeting')">
              {{ t('auth.skipLogin') }}
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- Hint -->
      <div class="text-center mt-6 text-xs text-ink-soft dark:text-paper/50">
        <p>默认账号: admin123</p>
        <p>默认密码: 123456</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const authStore = useAuthStore()

const formRef = ref()
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: t('auth.username'), trigger: 'blur' }],
  password: [{ required: true, message: t('auth.password'), trigger: 'blur' }],
}

const handleLogin = async () => {
  await formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return

    loading.value = true
    try {
      const result = await authStore.login(loginForm.username, loginForm.password)

      if (result.success) {
        ElMessage.success(t('auth.loginSuccess'))
        const redirect = (route.query.redirect as string) || '/meeting'
        router.push(redirect)
      } else {
        ElMessage.error(result.message)
      }
    } finally {
      loading.value = false
    }
  })
}

const handleWechatLogin = () => {
  ElMessage.info(t('common.developingHint'))
}
</script>
