// src/services/auth.ts
import { httpPost, httpGet } from './http'
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  User,
  ApiResponse
} from '@/types'

export const authAPI = {
  // 登录
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await httpPost<ApiResponse<LoginResponse>>('/auth/login', data)
    return res.data.data
  },

  // 注册
  register: async (
    data: RegisterRequest
  ): Promise<RegisterResponse> => {
    const res = await httpPost<ApiResponse<RegisterResponse>>(
      '/auth/register',
      data
    )
    return res.data.data
  },

  // 获取用户信息
  getProfile: async (): Promise<User> => {
    const res = await httpGet<ApiResponse<User>>('/auth/profile')
    return res.data.data
  },

  // 登出
  logout: async (): Promise<void> => {
    await httpPost('/auth/logout')
  }
}
