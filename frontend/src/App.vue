<template>
  <RouterView />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import { authAPI } from './services/auth'

const authStore = useAuthStore()

onMounted(async () => {
  // 应用启动时检查登录状态
  const token = localStorage.getItem('token')
  if (token && !authStore.user) {
    try {
      const user = await authAPI.getProfile()
      authStore.setUser(user)
    } catch (error) {
      // token 无效，清除
      localStorage.removeItem('token')
    }
  }
})
</script>

<style lang="scss">
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>