import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { authAPI } from '@/services/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token') || null)
  const isAuthenticated = computed(() => !!token.value)

  const setUser = (userData: User) => { user.value = userData }
  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const login = async (username: string, password: string) => {
    const response = await authAPI.login({ username, password })
    if (!response?.token) throw new Error('登录失败')
    setToken(response.token)
    const u = { id: response.userId, username: response.username } as User
    setUser(u)
    return u
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  const initUser = async () => {
    if (!token.value) return null
    try {
      const profile = await authAPI.getProfile()
      setUser(profile)
      return profile
    } catch {
      return null
    }
  }

  return { user, token, isAuthenticated, login, logout, setUser, setToken, initUser }
})
