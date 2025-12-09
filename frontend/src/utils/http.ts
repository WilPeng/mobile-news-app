import { ElMessage } from 'element-plus'
import type { ApiResponse } from '@/types'

// 环境配置（优先从 .env 读取）
const API_BASE_URL =
  import.meta.env.VITE_APP_API_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api'  // 默认后端地址

console.log('当前 API_BASE_URL:', API_BASE_URL)

const TIMEOUT = 30000 // 30秒超时


// 请求拦截器配置
interface RequestConfig extends RequestInit {
  timeout?: number
  showError?: boolean
  showLoading?: boolean
  headers?: Record<string, string>
}

// 请求错误
class HttpError extends Error {
  constructor(
    message: string,
    public status?: number
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

class HttpClient {
  private requestCount = 0

  private showLoading() {
    this.requestCount++
  }

  private hideLoading() {
    this.requestCount--
    if (this.requestCount < 0) this.requestCount = 0
  }

  private getHeaders(config?: RequestConfig): HeadersInit {
    const headers: HeadersInit = {}

    // 默认 JSON
    if (!(config?.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json'
      headers['Accept'] = 'application/json'
    }

    // Token
    const token = localStorage.getItem('token')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    // 自定义
    if (config?.headers) {
      Object.assign(headers, config.headers)
    }

    return headers
  }

  /**
   * ⚠ 适配你当前后端的响应格式：
   * { success: true/false, message: "...", data: {...} }
   */
  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    let json: any = null
    try {
      json = await response.json()
    } catch (err) {
      throw new HttpError('服务器返回非 JSON 数据', response.status)
    }

    // HTTP 错误
    if (!response.ok) {
      throw new HttpError(json?.message || response.statusText, response.status)
    }

    // 业务错误
    if (json.success === false) {
      throw new HttpError(json.message || '请求失败', response.status)
    }

    return json
  }

  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new HttpError(`请求超时（${timeout}ms）`))
      }, timeout)
    })
  }

  async request<T = any>(endpoint: string, config: RequestConfig = {}): Promise<ApiResponse<T>> {
    const { timeout = TIMEOUT, showError = true, showLoading = true, ...req } = config

    if (showLoading) this.showLoading()

    try {
      const url = `${API_BASE_URL}${endpoint}`

      const fetchPromise = fetch(url, {
        ...req,
        headers: this.getHeaders(config),
        credentials: 'include'
      })

      const response = await Promise.race([
        fetchPromise,
        this.createTimeoutPromise(timeout)
      ])

      return await this.handleResponse<T>(response)

    } catch (err: any) {
      if (showError) this.showErrorMessage(err)

      if (err.status === 401) this.handleAuthError()

      throw err
    } finally {
      if (showLoading) this.hideLoading()
    }
  }

  private showErrorMessage(error: HttpError) {
    let message = error.message

    if (error.message.includes('Failed to fetch')) {
      message = '网络连接失败，请检查网络'
    }

    ElMessage({
      message,
      type: 'error',
      duration: 3000
    })
  }

  private handleAuthError() {
    localStorage.removeItem('token')
    if (window.location.pathname !== '/login') {
      ElMessage.warning('登录已过期，请重新登录')
      setTimeout(() => {
        window.location.href = '/login'
      }, 500)
    }
  }

  get<T>(endpoint: string, params?: Record<string, any>, config?: RequestConfig) {
    let url = endpoint

    if (params) {
      const qs = new URLSearchParams(params).toString()
      url = `${endpoint}?${qs}`
    }

    return this.request<T>(url, { ...config, method: 'GET' })
  }

  post<T>(endpoint: string, data?: any, config?: RequestConfig) {
    return this.request<T>(endpoint, {
      ...config,
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data)
    })
  }

  put<T>(endpoint: string, data?: any, config?: RequestConfig) {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  delete<T>(endpoint: string, config?: RequestConfig) {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' })
  }

  upload<T>(endpoint: string, file: File, fieldName = 'file', extra?: Record<string, any>) {
    const formData = new FormData()
    formData.append(fieldName, file)
    if (extra) Object.keys(extra).forEach(k => formData.append(k, extra[k]))

    return this.request<T>(endpoint, {
      method: 'POST',
      body: formData
    })
  }
}

export const http = new HttpClient()

export const request = http.request.bind(http)
export const get = http.get.bind(http)
export const post = http.post.bind(http)
export const put = http.put.bind(http)
export const del = http.delete.bind(http)
export const upload = http.upload.bind(http)

export type { RequestConfig }
