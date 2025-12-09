<template>
  <div class="register-view">
    <MobileLayout title="注册" show-back @back="handleBack">
      <div class="register-container">
        <div class="register-header">
          <img src="@/assets/logo.png" alt="Logo" class="logo" v-if="logoUrl">
          <h1 class="app-title">创建账户</h1>
        </div>

        <div class="register-form-wrapper">
          <el-form ref="formRef" :model="form" :rules="rules" size="large" class="register-form"
            @submit.prevent="handleRegister" @keyup.enter="handleRegister">
            <el-form-item prop="username">
              <el-input v-model="form.username" placeholder="请输入用户名（3-20位）" :prefix-icon="User" clearable
                @blur="checkUsername" @focus="clearError" />
              <div v-if="usernameStatus" class="field-status">
                <el-icon v-if="usernameStatus === 'checking'" class="loading">
                  <Loading />
                </el-icon>
                <el-icon v-else-if="usernameStatus === 'available'" class="success">
                  <CircleCheck />
                </el-icon>
                <el-icon v-else-if="usernameStatus === 'unavailable'" class="error">
                  <CircleClose />
                </el-icon>
                <span class="status-text">{{ usernameMessage }}</span>
              </div>
            </el-form-item>

            <el-form-item prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱（可选）" :prefix-icon="Message" clearable @blur="checkEmail"
                @focus="clearError" />
              <div v-if="emailStatus" class="field-status">
                <el-icon v-if="emailStatus === 'checking'" class="loading">
                  <Loading />
                </el-icon>
                <el-icon v-else-if="emailStatus === 'available'" class="success">
                  <CircleCheck />
                </el-icon>
                <el-icon v-else-if="emailStatus === 'unavailable'" class="error">
                  <CircleClose />
                </el-icon>
                <span class="status-text">{{ emailMessage }}</span>
              </div>
            </el-form-item>

            <el-form-item prop="phone" v-if="showPhoneField">
              <el-input v-model="form.phone" placeholder="请输入手机号" :prefix-icon="Iphone" clearable @focus="clearError">
                <template #prepend>
                  <el-select v-model="phonePrefix" placeholder="+86" style="width: 80px">
                    <el-option label="+86" value="+86" />
                    <el-option label="+852" value="+852" />
                    <el-option label="+853" value="+853" />
                    <el-option label="+886" value="+886" />
                  </el-select>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input v-model="form.password" type="password" placeholder="请输入密码（至少6位）" :prefix-icon="Lock"
                show-password @input="checkPasswordStrength" @focus="clearError" />
              <div v-if="passwordStrength.score > 0" class="password-strength">
                <div class="strength-bar">
                  <div class="strength-level" :class="`strength-${passwordStrength.score}`"
                    :style="{ width: `${(passwordStrength.score / 4) * 100}%` }"></div>
                </div>
                <div class="strength-text">
                  密码强度：{{ passwordStrength.text }}
                  <span v-if="passwordStrength.suggestions.length" class="suggestion">
                    {{ passwordStrength.suggestions[0] }}
                  </span>
                </div>
              </div>
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input v-model="form.confirmPassword" type="password" placeholder="请确认密码" :prefix-icon="Lock"
                show-password @focus="clearError" />
              <div v-if="confirmStatus" class="field-status">
                <el-icon v-if="confirmStatus === 'checking'" class="loading">
                  <Loading />
                </el-icon>
                <el-icon v-else-if="confirmStatus === 'match'" class="success">
                  <CircleCheck />
                </el-icon>
                <el-icon v-else-if="confirmStatus === 'mismatch'" class="error">
                  <CircleClose />
                </el-icon>
                <span class="status-text">{{ confirmMessage }}</span>
              </div>
            </el-form-item>

            <el-form-item prop="inviteCode" v-if="showInviteCode">
              <el-input v-model="form.inviteCode" placeholder="请输入邀请码（可选）" :prefix-icon="Key" clearable
                @focus="clearError" />
            </el-form-item>

            <el-form-item prop="agreement">
              <el-checkbox v-model="form.agreement">
                我已阅读并同意
                <router-link to="/terms" class="link">《服务条款》</router-link>
                和
                <router-link to="/privacy" class="link">《隐私政策》</router-link>
              </el-checkbox>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="loading" :disabled="loading || !canSubmit" class="register-button"
                @click="handleRegister">
                {{ loading ? '注册中...' : '立即注册' }}
              </el-button>
            </el-form-item>

            <div v-if="errorMessage" class="error-message">
              <el-icon>
                <Warning />
              </el-icon>
              <span>{{ errorMessage }}</span>
            </div>
          </el-form>

          <div class="verification-methods" v-if="showVerification">
            <el-divider content-position="center">验证方式</el-divider>
            <div class="verification-options">
              <el-button :type="verificationMethod === 'sms' ? 'primary' : 'default'" class="verification-btn"
                @click="verificationMethod = 'sms'">
                <el-icon>
                  <Message />
                </el-icon>
                短信验证
              </el-button>
              <el-button :type="verificationMethod === 'email' ? 'primary' : 'default'" class="verification-btn"
                @click="verificationMethod = 'email'">
                <el-icon>
                  <MessageBox />
                </el-icon>
                邮箱验证
              </el-button>
            </div>

            <div v-if="verificationMethod" class="verification-code">
              <el-input v-model="verificationCode" placeholder="请输入验证码" class="code-input">
                <template #append>
                  <el-button :disabled="countdown > 0 || !canSendCode" @click="sendVerificationCode" class="send-btn">
                    {{ countdown > 0 ? `${countdown}s后重新发送` : '发送验证码' }}
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>

          <div class="divider">
            <span>或</span>
          </div>

          <div class="third-party-register">
            <el-button class="social-button wechat" @click="handleWechatRegister">
              <el-icon>
                <ChatDotSquare />
              </el-icon>
              微信注册
            </el-button>
            <el-button class="social-button qq" @click="handleQQRegister">
              <el-icon>
                <ChatDotSquare />
              </el-icon>
              QQ注册
            </el-button>
          </div>

          <div class="login-link">
            已有账号？
            <router-link to="/login" class="link">
              立即登录
            </router-link>
          </div>
        </div>

        <div class="footer">
          <p class="agreement">
            注册即表示您同意我们的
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
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import {
  User,
  Lock,
  Message,
  Iphone,
  Key,
  Warning,
  Loading,
  CircleCheck,
  CircleClose,
  ChatDotSquare,
  MessageBox
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import MobileLayout from '../../components/Layout/MobileLayout.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

// 响应式数据
const formRef = ref<FormInstance>()
const loading = ref(false)
const errorMessage = ref('')
const logoUrl = ref('')
const phonePrefix = ref('+86')
const verificationMethod = ref<'sms' | 'email'>('sms')
const verificationCode = ref('')
const countdown = ref(0)
const countdownTimer = ref<number>()

// 字段状态
const usernameStatus = ref<'checking' | 'available' | 'unavailable' | ''>('')
const usernameMessage = ref('')
const emailStatus = ref<'checking' | 'available' | 'unavailable' | ''>('')
const emailMessage = ref('')
const confirmStatus = ref<'checking' | 'match' | 'mismatch' | ''>('')
const confirmMessage = ref('')

// 密码强度
const passwordStrength = reactive({
  score: 0,
  text: '',
  suggestions: [] as string[]
})

// 表单数据
const form = reactive({
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  inviteCode: '',
  agreement: false
})

// 配置
const showPhoneField = ref(false)
const showInviteCode = ref(false)
const showVerification = ref(false)

// 计算属性
const canSendCode = computed(() => {
  if (verificationMethod.value === 'sms') {
    return !!form.phone
  } else {
    return !!form.email
  }
})

const canSubmit = computed(() => {
  if (!form.agreement) return false
  if (usernameStatus.value === 'unavailable') return false
  if (emailStatus.value === 'unavailable') return false
  if (confirmStatus.value === 'mismatch') return false
  if (showVerification.value && !verificationCode.value) return false
  return true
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

const validateEmail = (rule: any, value: string, callback: any) => {
  if (value && !/^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/.test(value)) {
    callback(new Error('请输入有效的邮箱地址'))
  } else {
    callback()
  }
}

const validatePhone = (rule: any, value: string, callback: any) => {
  if (showPhoneField.value && !value) {
    callback(new Error('请输入手机号'))
  } else if (value && !/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入有效的手机号'))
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

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请确认密码'))
  } else if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const validateAgreement = (rule: any, value: boolean, callback: any) => {
  if (!value) {
    callback(new Error('请阅读并同意服务条款和隐私政策'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [
    { required: true, validator: validateUsername, trigger: 'blur' }
  ],
  email: [
    { validator: validateEmail, trigger: 'blur' }
  ],
  phone: [
    { validator: validatePhone, trigger: 'blur' }
  ],
  password: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ],
  agreement: [
    { required: true, validator: validateAgreement, trigger: 'change' }
  ]
}

// 监听密码确认
watch(
  () => [form.password, form.confirmPassword],
  ([password, confirmPassword]) => {
    if (!confirmPassword) {
      confirmStatus.value = ''
      confirmMessage.value = ''
      return
    }

    if (!password) return

    confirmStatus.value = 'checking'
    setTimeout(() => {
      if (confirmPassword === password) {
        confirmStatus.value = 'match'
        confirmMessage.value = '密码匹配'
      } else {
        confirmStatus.value = 'mismatch'
        confirmMessage.value = '密码不匹配'
      }
    }, 300)
  }
)

// 方法
const clearError = () => {
  errorMessage.value = ''
}

const checkUsername = async () => {
  if (!form.username || form.username.length < 3) {
    usernameStatus.value = ''
    usernameMessage.value = ''
    return
  }

  usernameStatus.value = 'checking'
  usernameMessage.value = '检查用户名...'

  try {
    // 这里应该调用后端API检查用户名是否可用
    const available = await authStore.checkUsername(form.username)

    if (available) {
      usernameStatus.value = 'available'
      usernameMessage.value = '用户名可用'
    } else {
      usernameStatus.value = 'unavailable'
      usernameMessage.value = '用户名已被使用'
    }
  } catch (error: any) {
    usernameStatus.value = ''
    usernameMessage.value = ''
    console.error('检查用户名失败:', error)
  }
}

const checkEmail = async () => {
  if (!form.email || !/^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/.test(form.email)) {
    emailStatus.value = ''
    emailMessage.value = ''
    return
  }

  emailStatus.value = 'checking'
  emailMessage.value = '检查邮箱...'

  try {
    // 这里应该调用后端API检查邮箱是否可用
    const available = await authStore.checkEmail(form.email)

    if (available) {
      emailStatus.value = 'available'
      emailMessage.value = '邮箱可用'
    } else {
      emailStatus.value = 'unavailable'
      emailMessage.value = '邮箱已被注册'
    }
  } catch (error: any) {
    emailStatus.value = ''
    emailMessage.value = ''
    console.error('检查邮箱失败:', error)
  }
}

const checkPasswordStrength = () => {
  const password = form.password
  if (!password) {
    Object.assign(passwordStrength, {
      score: 0,
      text: '',
      suggestions: []
    })
    return
  }

  let score = 0
  const suggestions: string[] = []

  // 长度检查
  if (password.length >= 8) score += 1
  else suggestions.push('密码至少8位')

  // 包含小写字母
  if (/[a-z]/.test(password)) score += 1
  else suggestions.push('包含小写字母')

  // 包含大写字母
  if (/[A-Z]/.test(password)) score += 1
  else suggestions.push('包含大写字母')

  // 包含数字
  if (/\d/.test(password)) score += 1
  else suggestions.push('包含数字')

  // 包含特殊字符
  if (/[^a-zA-Z0-9]/.test(password)) score += 1
  else suggestions.push('包含特殊字符')

  // 设置强度文本
  const texts = ['非常弱', '弱', '一般', '强', '非常强']
  passwordStrength.score = score
  passwordStrength.text = texts[score] || ''
  passwordStrength.suggestions = score >= 4 ? [] : suggestions
}

const startCountdown = () => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
  }

  countdown.value = 60
  countdownTimer.value = window.setInterval(() => {
    countdown.value--
    if (countdown.value <= 0 && countdownTimer.value) {
      clearInterval(countdownTimer.value)
      countdownTimer.value = undefined
    }
  }, 1000)
}

const sendVerificationCode = async () => {
  if (countdown.value > 0) return

  try {
    let target = ''
    if (verificationMethod.value === 'sms') {
      if (!form.phone) {
        ElMessage.warning('请输入手机号')
        return
      }
      target = form.phone
    } else {
      if (!form.email) {
        ElMessage.warning('请输入邮箱')
        return
      }
      target = form.email
    }

    // 调用后端API发送验证码
    await authStore.sendVerificationCode(verificationMethod.value, target)

    ElMessage.success(`验证码已发送到${target}`)
    startCountdown()
  } catch (error: any) {
    ElMessage.error(error.message || '发送验证码失败')
  }
}

const handleRegister = async () => {
  if (!formRef.value) return

  try {
    clearError()

    const valid = await formRef.value.validate()
    if (!valid) return

    if (!canSubmit.value) {
      ElMessage.warning('请完成所有必填项')
      return
    }

    if (showVerification.value && !verificationCode.value) {
      ElMessage.warning('请输入验证码')
      return
    }

    loading.value = true

    // 准备注册数据
    const registerData: any = {
      username: form.username,
      password: form.password
    }

    if (form.email) registerData.email = form.email
    if (form.phone) registerData.phone = phonePrefix.value + form.phone
    if (form.inviteCode) registerData.inviteCode = form.inviteCode
    if (showVerification.value) {
      registerData.verificationCode = verificationCode.value
      registerData.verificationMethod = verificationMethod.value
    }

    // 调用注册API
    await authStore.register(registerData)

    ElMessage.success({
      message: '注册成功！正在跳转到登录页面...',
      duration: 2000
    })

    // 延迟跳转，让用户看到成功消息
    setTimeout(() => {
      router.push({
        path: '/login',
        query: { username: form.username }
      })
    }, 1500)

  } catch (error: any) {
    console.error('注册失败:', error)

    // 根据错误类型显示不同的错误信息
    if (error.message.includes('网络') || error.message.includes('连接')) {
      errorMessage.value = '网络连接失败，请检查网络设置'
    } else if (error.message.includes('用户名') && error.message.includes('存在')) {
      errorMessage.value = '用户名已存在，请更换用户名'
    } else if (error.message.includes('邮箱') && error.message.includes('存在')) {
      errorMessage.value = '邮箱已被注册，请更换邮箱'
    } else if (error.message.includes('验证码')) {
      errorMessage.value = '验证码错误或已过期'
    } else if (error.message.includes('邀请码')) {
      errorMessage.value = '邀请码无效或已过期'
    } else {
      errorMessage.value = error.message || '注册失败，请重试'
    }

    // 添加震动效果（移动端）
    if (window.navigator.vibrate) {
      window.navigator.vibrate(200)
    }

  } finally {
    loading.value = false
  }
}

const handleWechatRegister = () => {
  ElMessage.info('微信注册功能开发中...')
}

const handleQQRegister = () => {
  ElMessage.info('QQ注册功能开发中...')
}

const handleBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

// 生命周期
onMounted(() => {
  // 从路由参数中预填用户名
  if (route.query.username) {
    form.username = route.query.username as string
  }

  // 检查是否有保存的注册信息
  const savedForm = localStorage.getItem('register_form')
  if (savedForm) {
    try {
      const parsed = JSON.parse(savedForm)
      Object.assign(form, parsed)
    } catch (e) {
      localStorage.removeItem('register_form')
    }
  }

  // 保存表单数据到本地存储（防止页面刷新丢失）
  const saveFormData = () => {
    localStorage.setItem('register_form', JSON.stringify(form))
  }

  // 监听表单变化
  Object.keys(form).forEach(key => {
    watch(() => (form as any)[key], () => {
      saveFormData()
    })
  })
})

// 清理定时器
onUnmounted(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
  }
  // 注册成功后清除保存的表单数据
  localStorage.removeItem('register_form')
})
</script>

<style scoped lang="scss">
.register-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  :deep(.mobile-layout) {
    background: transparent;
  }
}

.register-container {
  min-height: 100vh;
  padding: 20px;
  display: flex;
  flex-direction: column;

  .register-header {
    text-align: center;
    margin-bottom: 30px;
    margin-top: 20px;

    .logo {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      margin-bottom: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .app-title {
      font-size: 24px;
      font-weight: 700;
      color: white;
      margin: 0;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  }

  .register-form-wrapper {
    flex: 1;
    background: white;
    border-radius: 20px;
    padding: 24px 20px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
    overflow-y: auto;
    max-height: calc(100vh - 140px);

    .register-form {
      margin-bottom: 24px;

      :deep(.el-form-item) {
        margin-bottom: 20px;
      }

      .field-status {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
        font-size: 12px;

        .el-icon {
          &.loading {
            color: var(--el-color-primary);
            animation: spin 1s linear infinite;
          }

          &.success {
            color: var(--el-color-success);
          }

          &.error {
            color: var(--el-color-error);
          }
        }

        .status-text {
          color: var(--el-text-color-secondary);
        }
      }

      .password-strength {
        margin-top: 8px;

        .strength-bar {
          height: 4px;
          background: var(--el-border-color);
          border-radius: 2px;
          overflow: hidden;
          margin-bottom: 4px;

          .strength-level {
            height: 100%;
            transition: all 0.3s ease;

            &.strength-1 {
              background: var(--el-color-error);
            }

            &.strength-2 {
              background: var(--el-color-warning);
            }

            &.strength-3 {
              background: #ffc107;
            }

            &.strength-4 {
              background: var(--el-color-success);
            }
          }
        }

        .strength-text {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: var(--el-text-color-secondary);

          .suggestion {
            color: var(--el-color-warning);
          }
        }
      }

      .register-button {
        width: 100%;
        height: 48px;
        font-size: 16px;
        font-weight: 500;
        border-radius: 12px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        margin-top: 8px;

        &:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }

        &:active:not(:disabled) {
          transform: translateY(0);
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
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

    .verification-methods {
      margin: 24px 0;

      :deep(.el-divider__text) {
        background: white;
        color: var(--el-text-color-secondary);
        font-size: 12px;
      }

      .verification-options {
        display: flex;
        gap: 12px;
        margin-bottom: 16px;

        .verification-btn {
          flex: 1;
          height: 40px;
          border-radius: 8px;

          .el-icon {
            margin-right: 6px;
          }
        }
      }

      .verification-code {
        .code-input {
          :deep(.el-input-group__append) {
            background: transparent;
            padding: 0;

            .send-btn {
              height: 100%;
              border: none;
              background: var(--el-color-primary);
              color: white;
              border-radius: 0 8px 8px 0;
              padding: 0 16px;

              &:disabled {
                background: var(--el-border-color);
                color: var(--el-text-color-secondary);
              }
            }
          }
        }
      }
    }

    .divider {
      display: flex;
      align-items: center;
      margin: 24px 0;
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

    .third-party-register {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;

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
          margin-right: 6px;
        }
      }
    }

    .login-link {
      text-align: center;
      color: var(--el-text-color-secondary);
      font-size: 14px;
      padding-top: 16px;
      border-top: 1px solid var(--el-border-color);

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

  .footer {
    margin-top: 24px;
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

// 动画
@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .register-container {
    padding: 16px;

    .register-form-wrapper {
      padding: 20px 16px;

      .register-button {
        height: 44px;
      }
    }

    .third-party-register {
      flex-direction: column;
    }
  }
}

// 暗黑模式支持
:deep(.dark) {
  .register-form-wrapper {
    background: var(--el-bg-color);
  }

  .verification-methods :deep(.el-divider__text) {
    background: var(--el-bg-color);
  }
}

// 页面加载动画
.register-form-wrapper {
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
</style>