import api from './api'
import type {
  Post,
  PaginationParams,
  PaginatedResponse,
  ApiResponse,
  UploadResponse
} from '@/types'

export const postsAPI = {
  getPosts: async (params: PaginationParams): Promise<PaginatedResponse<Post>> => {
    const response = await api.get<ApiResponse<PaginatedResponse<Post>>>('/posts', { params })
    return response.data.data
  },

  getPost: async (id: string): Promise<Post> => {
    const response = await api.get<ApiResponse<Post>>(`/posts/${id}`)
    return response.data.data
  },

  createPost: async (data: Partial<Post>): Promise<Post> => {
    const response = await api.post<ApiResponse<Post>>('/posts', data)
    return response.data.data
  },

  updatePost: async (id: string, data: Partial<Post>): Promise<Post> => {
    const response = await api.put<ApiResponse<Post>>(`/posts/${id}`, data)
    return response.data.data
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`)
  },

  uploadImage: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData()
    formData.append('image', file)

    const response = await api.post<ApiResponse<UploadResponse>>('/posts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data.data
  }
}
