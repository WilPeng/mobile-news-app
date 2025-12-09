<template>
  <div class="login-view">
    <MobileLayout title="登录" show-back @back="handleBack">
      <div class="login-container">
        <div class="login-header">
          <img src="@/assets/logo.png" alt="Logo" class="logo" v-if="logoUrl">
          <h1 class="app-title">系统登录</h1>
        </div>

        <div class="login-form-wrapper">
          <div class="form-container">
            <h2 class="welcome-text">欢迎回来</h2>
            <p class="subtitle">登录您的账户继续</p>

            <el-form ref="formRef" :model="form" :rules="rules" size="large" class="login-form"
              @submit.prevent="handleLogin" @keyup.enter="handleLogin">
              <el-form-item prop="username">
                <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" clearable
                  @focus="clearError" />
              </el-form-item>

              <el-form-item prop="password">
                <el-input v-model="form.password" type="password" placeholder="请输入密码" :prefix-icon="Lock" show-password
                  @focus="clearError" />
              </el-form-item>

              <div class="form-options">
                <el-checkbox v-model="rememberMe" label="记住我" />
                <router-link to="/forgot-password" class="forgot-link">
                  忘记密码?
                </router-link>
              </div>

              <el-form-item>
                <el-button type="primary" :loading="loading" :disabled="loading" class="login-button"
                  @click="handleLogin">
                  {{ loading ? '登录中...' : '登录' }}
                </el-button>
              </el-form-item>

              <div v-if="errorMessage" class="error-message">
                <el-icon>
                  <Warning />
                </el-icon>
                <span>{{ errorMessage }}</span>
              </div>
            </el-form>

            <div class="divider">
              <span>或者</span>
            </div>

            <div class="third-party-login">
              <el-button class="social-button wechat" @click="handleWechatLogin">
                <el-icon>
                  <ChatDotSquare />
                </el-icon>
                微信登录
              </el-button>
              <el-button class="social-button qq" @click="handleQQLogin">
                <el-icon>
                  <ChatDotSquare />
                </el-icon>
                QQ登录
              </el-button>
            </div>

            <div class="register-link">
              还没有账号？
              <router-link to="/register" class="link">
                立即注册
              </router-link>
            </div>
          </div>

          <!-- 演示区域 -->
          <div class="demo-section" v-if="showDemo">
            <el-divider content-position="center">演示账号</el-divider>
            <div class="demo-accounts">
              <el-button v-for="account in demoAccounts" :key="account.username" class="demo-account-btn"
                @click="useDemoAccount(account)">
                <div class="account-info">
                  <span class="username">{{ account.username }}</span>
                  <span class="role">{{ account.role }}</span>
                </div>
              </el-button>
            </div>
            <el-button type="primary" plain class="quick-login-btn" @click="quickLogin">
              <el-icon>
                <MagicStick />
              </el-icon>
              快速登录（演示）
            </el-button>
          </div>
        </div>

        <div class="footer">
          <p class="agreement">
            登录即表示您同意我们的
            <router-link to="/terms" class="link">服务条款</router-link>
            和
            <router-link to="/privacy" class="link">隐私政策</router-link>
          </p>
          <p class="copyright">© 2024 公司名称 版权所有</p>
        </div>
      </div>
    </MobileLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import {
  User,
  Lock,
  Warning,
  ChatDotSquare,
  MagicStick
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { useUserStore } from '../../stores/user'
import { useAppStore } from '../../stores/app'
import MobileLayout from '../../components/Layout/MobileLayout.vue'
import type { LoginForm } from '../../types'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()
const appStore = useAppStore()

// 响应式数据
const formRef = ref<FormInstance>()
const loading = ref(false)
const errorMessage = ref('')
const rememberMe = ref(true)
const logoUrl = ref('')

// 表单数据
const form = reactive<LoginForm>({
  username: '',
  password: ''
})

// 验证规则
const validateUsername = (rule: any, value: string, callback: any) => {
  if (!value.trim()) {
    callback(new Error('请输入用户名'))
  } else if (value.length < 3 || value.length > 20) {
    callback(new Error('用户名长度为3-20个字符'))
  } else if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(value)) {
    callback(new Error('用户名只能包含中文、英文、数字和下划线'))
  } else {
    callback()
  }
}

const validatePassword = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码长度不能少于6位'))
  } else if (value.length > 32) {
    callback(new Error('密码长度不能超过32位'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [{ required: true, validator: validateUsername, trigger: 'blur' }],
  password: [{ required: true, validator: validatePassword, trigger: 'blur' }]
}

// 演示账号
const demoAccounts = ref([
  { username: 'admin', password: 'admin123', role: '管理员' },
  { username: 'user', password: 'user123', role: '普通用户' },
  { username: 'test', password: 'test123', role: '测试用户' }
])

// 是否显示演示模式
const showDemo = computed(() => appStore.showDemoFeatures)

// 清除错误
const clearError = () => {
  errorMessage.value = ''
}

// ⭐⭐⭐ 登录逻辑（已升级成对接后端版本）
const handleLogin = async () => {
  if (!formRef.value) return

  try {
    clearError()

    const valid = await formRef.value.validate()
    if (!valid) return

    loading.value = true

    const userData = await authStore.login(form.username, form.password)

    if (!userData) {
      throw new Error('登录失败，请重试')
    }

    ElMessage.success(`欢迎回来，${userData.username}！`)
    router.push('/')

  } catch (error: any) {
    const msg = error.message || '登录失败，请重试'

    if (msg.includes('用户不存在')) {
      errorMessage.value = '用户不存在'
    } else if (msg.includes('密码')) {
      errorMessage.value = '密码错误'
    } else {
      errorMessage.value = msg
    }

    if (window.navigator.vibrate) {
      window.navigator.vibrate(200)
    }

  } finally {
    loading.value = false
  }
}

const quickLogin = async () => {
  const demoAccount = demoAccounts.value[0]
  form.username = demoAccount.username
  form.password = demoAccount.password
  await handleLogin()
}

const useDemoAccount = async (account: any) => {
  form.username = account.username
  form.password = account.password
  await handleLogin()
}

const handleWechatLogin = () => {
  ElMessage.info('微信登录功能开发中...')
}

const handleQQLogin = () => {
  ElMessage.info('QQ登录功能开发中...')
}

const handleBack = () => {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

onMounted(() => {
  const savedUsername = localStorage.getItem('savedUsername')
  if (savedUsername && localStorage.getItem('rememberMe') === 'true') {
    form.username = savedUsername
  }

  const autoLogin = route.query.autoLogin === 'true'
  if (autoLogin && form.username && form.password) {
    handleLogin()
  }
})
</script>

<style scoped lang="scss">
.login-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  :deep(.mobile-layout) {
    background: transparent;
  }
}

.login-container {
  min-height: 100vh;
  padding: 20px;
  display: flex;
  flex-direction: column;

  .login-header {
    text-align: center;
    margin-bottom: 40px;
    margin-top: 20px;

    .logo {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      margin-bottom: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .app-title {
      font-size: 28px;
      font-weight: 700;
      color: white;
      margin: 0;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  }

  .login-form-wrapper {
    flex: 1;
    background: white;
    border-radius: 20px;
    padding: 32px 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);

    .form-container {
      margin-bottom: 32px;

      .welcome-text {
        font-size: 24px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin-bottom: 8px;
        text-align: center;
      }

      .subtitle {
        color: var(--el-text-color-secondary);
        text-align: center;
        margin-bottom: 32px;
        font-size: 14px;
      }
    }

    .login-form {
      :deep(.el-form-item) {
        margin-bottom: 24px;
      }

      .form-options {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;

        .forgot-link {
          color: var(--el-color-primary);
          text-decoration: none;
          font-size: 14px;

          &:hover {
            text-decoration: underline;
          }
        }
      }

      .login-button {
        width: 100%;
        height: 48px;
        font-size: 16px;
        font-weight: 500;
        border-radius: 12px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }

        &:active {
          transform: translateY(0);
        }
      }

      .error-message {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--el-color-error);
        background: var(--el-color-error-light-9);
        padding: 12px;
        border-radius: 8px;
        margin-top: 16px;
        font-size: 14px;

        .el-icon {
          font-size: 16px;
        }
      }
    }

    .divider {
      display: flex;
      align-items: center;
      margin: 32px 0;
      color: var(--el-text-color-secondary);

      &::before,
      &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--el-border-color);
      }

      span {
        padding: 0 16px;
        font-size: 14px;
      }
    }

    .third-party-login {
      display: flex;
      gap: 16px;
      margin-bottom: 32px;

      .social-button {
        flex: 1;
        height: 44px;
        border-radius: 10px;

        &.wechat {
          background: #07C160;
          color: white;
          border: none;

          &:hover {
            background: #06ad56;
          }
        }

        &.qq {
          background: #12B7F5;
          color: white;
          border: none;

          &:hover {
            background: #0fa7e0;
          }
        }

        .el-icon {
          margin-right: 8px;
        }
      }
    }

    .register-link {
      text-align: center;
      color: var(--el-text-color-secondary);
      font-size: 14px;

      .link {
        color: var(--el-color-primary);
        text-decoration: none;
        font-weight: 500;
        margin-left: 4px;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .demo-section {
    margin-top: 32px;
    padding-top: 24px;
    border-top: 1px solid var(--el-border-color);

    :deep(.el-divider__text) {
      background: white;
      color: var(--el-text-color-secondary);
      font-size: 12px;
    }

    .demo-accounts {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;

      .demo-account-btn {
        flex: 1;
        flex-direction: column;
        align-items: center;
        padding: 12px;
        border-radius: 10px;
        border: 1px solid var(--el-border-color);
        background: var(--el-fill-color-light);

        &:hover {
          border-color: var(--el-color-primary);
          background: var(--el-color-primary-light-9);
        }

        .account-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;

          .username {
            font-weight: 500;
            font-size: 14px;
          }

          .role {
            font-size: 12px;
            color: var(--el-text-color-secondary);
          }
        }
      }
    }

    .quick-login-btn {
      width: 100%;
      height: 44px;
      border-radius: 10px;

      .el-icon {
        margin-right: 8px;
      }
    }
  }

  .footer {
    margin-top: 32px;
    text-align: center;

    .agreement {
      color: rgba(255, 255, 255, 0.8);
      font-size: 12px;
      margin-bottom: 8px;

      .link {
        color: white;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    .copyright {
      color: rgba(255, 255, 255, 0.6);
      font-size: 12px;
      margin: 0;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .login-container {
    padding: 16px;

    .login-form-wrapper {
      padding: 24px 16px;

      .welcome-text {
        font-size: 22px;
      }

      .login-button {
        height: 44px;
      }
    }

    .third-party-login {
      flex-direction: column;
    }
  }
}

// 暗黑模式支持
:deep(.dark) {
  .login-form-wrapper {
    background: var(--el-bg-color);
  }

  .demo-account-btn {
    background: var(--el-bg-color-page) !important;
  }
}

// 动画效果
.login-form-wrapper {
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-button {
  transition: all 0.3s ease;
}

.social-button {
  transition: all 0.3s ease;
}
</style>