import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, UserProfile, UserSettings } from '@/types'
import { http } from '@/utils/http'

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref<User | null>(null)
  const profile = ref<UserProfile | null>(null)
  const settings = ref<UserSettings | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const isAuthenticated = computed(() => !!user.value)
  const isProfileComplete = computed(() => {
    if (!profile.value) return false
    return !!profile.value.nickname && !!profile.value.avatar
  })
  const getUserInfo = computed(() => ({
    id: user.value?.id,
    username: user.value?.username,
    email: user.value?.email,
    avatar: profile.value?.avatar,
    nickname: profile.value?.nickname
  }))


  const fetchUserProfile = async () => {
    try {
      // 获取用户资料（假设后端有 /api/user/profile 接口）
      const response = await http.get<{ data: UserProfile }>('/api/user/profile')
      profile.value = response.data
    } catch (err) {
      console.error('获取用户资料失败:', err)
      // 如果接口不存在，创建默认资料
      profile.value = {
        avatar: '',
        nickname: user.value?.username || '',
        bio: '',
        gender: 0,
        birthday: '',
        location: ''
      }
    }
  }

  const fetchUserSettings = async () => {
    try {
      // 获取用户设置（假设后端有 /api/user/settings 接口）
      const response = await http.get<{ data: UserSettings }>('/api/user/settings')
      settings.value = response.data
    } catch (err) {
      console.error('获取用户设置失败:', err)
      // 如果接口不存在，创建默认设置
      settings.value = {
        theme: 'light',
        language: 'zh-CN',
        notification: {
          email: true,
          push: true,
          sound: true
        },
        privacy: {
          showOnlineStatus: true,
          allowSearch: true,
          allowFollow: true
        }
      }
    }
  }

  const updateProfile = async (data: Partial<UserProfile>) => {
    try {
      loading.value = true
      error.value = null

      const response = await http.put<{ data: UserProfile }>('/api/user/profile', data)
      profile.value = { ...profile.value, ...response.data }

      return response.data
    } catch (err: any) {
      error.value = err.message || '更新资料失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateAvatar = async (avatarFile: File) => {
    try {
      loading.value = true

      const formData = new FormData()
      formData.append('avatar', avatarFile)

      const response = await http.post<{ data: { avatar: string } }>('/api/user/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (profile.value) {
        profile.value.avatar = response.data.avatar
      }

      return response.data.avatar
    } catch (err: any) {
      error.value = err.message || '更新头像失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateSettings = async (data: Partial<UserSettings>) => {
    try {
      loading.value = true
      error.value = null

      const response = await http.put<{ data: UserSettings }>('/api/user/settings', data)
      settings.value = { ...settings.value, ...response.data }

      // 应用主题设置
      if (data.theme) {
        applyTheme(data.theme)
      }

      return response.data
    } catch (err: any) {
      error.value = err.message || '更新设置失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const applyTheme = (theme: string) => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('theme', theme)
  }

  const clearUser = () => {
    user.value = null
    profile.value = null
    settings.value = null
    localStorage.removeItem('token')
  }

  // 初始化
  const init = async () => {
    const token = localStorage.getItem('token')

    // 应用主题
    const savedTheme = localStorage.getItem('theme') || 'light'
    applyTheme(savedTheme)
  }

  return {
    // 状态
    user,
    profile,
    settings,
    loading,
    error,

    // 计算属性
    isAuthenticated,
    isProfileComplete,
    getUserInfo,

    // Actions
    fetchUserProfile,
    fetchUserSettings,
    updateProfile,
    updateAvatar,
    updateSettings,
    applyTheme,
    clearUser,
    init
  }
})