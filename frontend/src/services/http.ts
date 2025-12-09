// src/services/http.ts
import axios from 'axios'

const http = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 8000
})

// ⭐ 请求拦截器：自动带 token
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ⭐ 响应拦截器
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg = error.response?.data?.message || '请求失败'
    return Promise.reject(new Error(msg))
  }
)

export const httpGet = (url: string, config?: any) => http.get(url, config)
export const httpPost = (url: string, data?: any, config?: any) => http.post(url, data, config)
export const httpPut = (url: string, data?: any, config?: any) => http.put(url, data, config)
export const httpDelete = (url: string, config?: any) => http.delete(url, config)
export const httpUpload = (url: string, data: any, config?: any) =>
  http.post(url, data, { ...config, headers: { 'Content-Type': 'multipart/form-data' } })
export const httpDownload = (url: string, config?: any) =>
  http.get(url, { ...config, responseType: 'blob' })
