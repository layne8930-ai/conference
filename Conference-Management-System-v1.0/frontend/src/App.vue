<template>
  <router-view />
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocaleStore } from '@/stores/locale'
import { useThemeStore } from '@/stores/theme'

const { locale } = useI18n()
const localeStore = useLocaleStore()
const themeStore = useThemeStore()

// 同步 i18n locale 和 store
watch(() => localeStore.locale, (newLocale) => {
  locale.value = newLocale
})

// 初始化 locale
locale.value = localeStore.locale
</script>
