import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as apiLogin } from '@/api/auth'
import type { AdminUser } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('admin_token'))
  const user = ref<AdminUser | null>(
    localStorage.getItem('admin_user') ? JSON.parse(localStorage.getItem('admin_user')!) : null
  )

  const isLoggedIn = () => !!token.value
  const isAdmin = () => user.value?.role === 'admin'

  const login = async (username: string, password: string) => {
    const data: any = await apiLogin({ username, password })
    if (data.user.role !== 'admin') {
      throw new Error('该账号无管理员权限')
    }
    token.value = data.token
    user.value = data.user
    localStorage.setItem('admin_token', data.token)
    localStorage.setItem('admin_user', JSON.stringify(data.user))
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  }

  return { token, user, isLoggedIn, isAdmin, login, logout }
})
