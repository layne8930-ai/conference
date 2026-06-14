<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <el-result icon="info" :title="t('auth.registerHint')" :sub-title="t('common.developingHint')">
      <template #extra>
        <el-button type="primary" @click="router.back()">
          {{ t('common.back') }}
        </el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { t } = useI18n()
</script>
