import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AppConfig, Notification, SystemStatus } from '@/types'
import { http } from '@/utils/http'

export const useAppStore = defineStore('app', () => {
  // 状态
  const config = ref<AppConfig | null>(null)
  const notifications = ref<Notification[]>([])
  const systemStatus = ref<SystemStatus | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 应用状态
  const isOnline = ref(navigator.onLine)
  const isMobile = ref(false)
  const showDemoFeatures = ref(import.meta.env.MODE === 'development')
  const unreadNotifications = computed(() =>
    notifications.value.filter(n => !n.read).length
  )

  // Actions
  const fetchAppConfig = async () => {
    try {
      loading.value = true
      error.value = null

      // 获取应用配置（假设后端有 /api/app/config 接口）
      const response = await http.get<{ data: AppConfig }>('/api/app/config')
      config.value = response.data

      return config.value
    } catch (err: any) {
      error.value = err.message || '获取应用配置失败'
      console.error('获取应用配置失败:', err)

      // 使用默认配置
      config.value = getDefaultConfig()
    } finally {
      loading.value = false
    }
  }

  const getDefaultConfig = (): AppConfig => ({
    appName: '我的应用',
    version: '1.0.0',
    copyright: '© 2024 我的公司',
    features: {
      enableRegister: true,
      enableSocialLogin: false,
      enableUpload: true,
      enableComments: true
    },
    limits: {
      maxUploadSize: 10 * 1024 * 1024, // 10MB
      maxPostsPerDay: 50,
      maxCommentsPerPost: 1000
    },
    register: {
      requireEmail: false,
      requirePhone: false,
      requireInviteCode: false,
      requireVerification: false
    },
    upload: {
      allowedTypes: ['image/jpeg', 'image/png', 'image/gif'],
      maxSize: 5 * 1024 * 1024 // 5MB
    }
  })

  const fetchNotifications = async () => {
    try {
      loading.value = true

      // 获取通知（假设后端有 /api/notifications 接口）
      const response = await http.get<{ data: Notification[] }>('/api/notifications')
      notifications.value = response.data

      return notifications.value
    } catch (err) {
      console.error('获取通知失败:', err)
      return []
    } finally {
      loading.value = false
    }
  }

  const markNotificationAsRead = async (id: number) => {
    try {
      await http.put(`/api/notifications/${id}/read`)

      const index = notifications.value.findIndex(n => n.id === id)
      if (index !== -1) {
        notifications.value[index].read = true
      }
    } catch (err) {
      console.error('标记通知为已读失败:', err)
    }
  }

  const markAllNotificationsAsRead = async () => {
    try {
      await http.put('/api/notifications/read-all')
      notifications.value.forEach(n => n.read = true)
    } catch (err) {
      console.error('标记所有通知为已读失败:', err)
    }
  }

  const fetchSystemStatus = async () => {
    try {
      // 获取系统状态（假设后端有 /api/system/status 接口）
      const response = await http.get<{ data: SystemStatus }>('/api/system/status')
      systemStatus.value = response.data
    } catch (err) {
      console.error('获取系统状态失败:', err)

      // 使用默认状态
      systemStatus.value = {
        onlineUsers: 0,
        totalPosts: 0,
        totalUsers: 0,
        serverLoad: 0,
        uptime: 0,
        lastUpdated: new Date().toISOString()
      }
    }
  }

  const checkDeviceType = () => {
    const userAgent = navigator.userAgent.toLowerCase()
    isMobile.value = /mobile|android|iphone|ipad|phone/.test(userAgent)
  }

  const setupNetworkListener = () => {
    window.addEventListener('online', () => {
      isOnline.value = true
      showToast('网络已恢复', 'success')
    })

    window.addEventListener('offline', () => {
      isOnline.value = false
      showToast('网络已断开', 'warning')
    })
  }

  const showToast = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'info') => {
    // 这里可以集成 Element Plus 的 ElMessage
    const ElMessage = require('element-plus').ElMessage
    ElMessage[type](message)
  }

  const init = async () => {
    checkDeviceType()
    setupNetworkListener()

    // 并行获取配置和系统状态
    await Promise.all([
      fetchAppConfig(),
      fetchSystemStatus()
    ])

    // 如果有登录状态，获取通知
    const token = localStorage.getItem('token')
    if (token) {
      await fetchNotifications()
    }
  }

  // 清理
  const cleanup = () => {
    window.removeEventListener('online', () => { })
    window.removeEventListener('offline', () => { })
  }

  return {
    // 状态
    config,
    notifications,
    systemStatus,
    loading,
    error,
    isOnline,
    isMobile,
    showDemoFeatures,

    // 计算属性
    unreadNotifications,

    // Actions
    fetchAppConfig,
    fetchNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    fetchSystemStatus,
    init,
    cleanup
  }
})