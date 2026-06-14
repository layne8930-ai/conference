import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Locale } from '@/types'
import { useI18n } from 'vue-i18n'

export const useLocaleStore = defineStore('locale', () => {
  const locale = ref<Locale>((localStorage.getItem('locale') as Locale) || 'zh-CN')

  const setLocale = (newLocale: Locale) => {
    locale.value = newLocale
    localStorage.setItem('locale', newLocale)
  }

  const toggleLocale = () => {
    const newLocale = locale.value === 'zh-CN' ? 'en-US' : 'zh-CN'
    setLocale(newLocale)
  }

  return {
    locale,
    setLocale,
    toggleLocale,
  }
})
