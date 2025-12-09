// src/services/api.ts
import {
  httpGet,
  httpPost,
  httpPut,
  httpDelete,
  httpUpload,
  httpDownload
} from './http'

// 为兼容你现有的 services 导入方式，导出一个具有 get/post/put/delete/upload/download 的对象。
// 注意：这些方法返回的是 AxiosResponse （即调用方可以使用 response.data）
const api = {
  get: <T = any>(url: string, config?: any) => httpGet<T>(url, config),
  post: <T = any>(url: string, data?: any, config?: any) => httpPost<T>(url, data, config),
  put: <T = any>(url: string, data?: any, config?: any) => httpPut<T>(url, data, config),
  delete: <T = any>(url: string, config?: any) => httpDelete<T>(url, config),
  upload: <T = any>(url: string, formData: FormData, config?: any) => httpUpload<T>(url, formData, config),
  download: (url: string, config?: any) => httpDownload(url, config)
}

export default api
