import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as apiLogin, register as apiRegister } from '@/api/auth'
import type { UserInfo as ApiUser } from '@/api/auth'
import { updateRole as apiUpdateRole } from '@/api/user'

// 前端使用的用户模型：后端字段 + 展示用的可选字段
export interface User {
  id: number | string
  username: string
  email?: string
  role: string
  createdAt?: string
  // 展示用扩展字段（后端暂不提供，给出友好默认值）
  nickname?: string
  memberNo?: string
  major?: string
  grade?: string
  avatar?: string
  stats?: {
    attended?: number
    certificates?: number
    points?: number
    serviceHours?: number
  }
}

// 将后端返回的精简用户补全为前端展示模型
function normalize(u: ApiUser): User {
  return {
    ...u,
    nickname: u.username,
    memberNo: String(u.id),
    stats: { attended: 0, certificates: 0, points: 0, serviceHours: 0 },
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  const isLoggedIn = ref(!!token.value)

  const persist = (u: User, t: string) => {
    user.value = u
    token.value = t
    isLoggedIn.value = true
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
  }

  const login = async (username: string, password: string) => {
    try {
      const data = await apiLogin({ username, password })
      persist(normalize(data.user), data.token)
      return { success: true, message: '登录成功' }
    } catch {
      return { success: false, message: '用户名或密码错误' }
    }
  }

  const register = async (username: string, password: string, email?: string) => {
    try {
      const data = await apiRegister({ username, password, email })
      persist(normalize(data.user), data.token)
      return { success: true, message: '注册成功' }
    } catch {
      return { success: false, message: '注册失败，用户名可能已存在' }
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    isLoggedIn.value = false
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  const switchRole = async (role: 'attendee' | 'volunteer') => {
    try {
      const updated = await apiUpdateRole({ role })
      const merged = { ...normalize(updated), stats: user.value?.stats }
      user.value = merged
      localStorage.setItem('user', JSON.stringify(merged))
    } catch {
      if (user.value) {
        user.value = { ...user.value, role }
        localStorage.setItem('user', JSON.stringify(user.value))
      }
    }
  }

  const initAuth = () => {
    const savedUser = localStorage.getItem('user')
    if (savedUser && token.value) {
      try {
        user.value = JSON.parse(savedUser)
        isLoggedIn.value = true
      } catch {
        logout()
      }
    }
  }

  initAuth()

  return { user, token, isLoggedIn, login, register, logout, switchRole }
})
