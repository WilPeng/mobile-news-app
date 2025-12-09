// 基础响应类型
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data: T
  code?: number
  timestamp?: number
}

// 分页参数
export interface PaginationParams {
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// 分页响应（统一使用 PaginatedResponse）
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

// 认证相关类型
export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  email?: string
  phone?: string
  inviteCode?: string
}

// 统一 login/register 响应格式
export interface AuthResponse {
  user: User
  token: string
}

// 用户相关类型
export interface User {
  id: number
  username: string
  email?: string
  phone?: string
  avatar?: string
  status: 'active' | 'inactive' | 'banned'
  role: 'user' | 'admin' | 'moderator'
  createdAt: string
  updatedAt: string
}

// 统一 id 字段名称
export interface UserProfile {
  id: number
  nickname: string
  bio: string
  avatar: string
  gender: 0 | 1 | 2
  birthday: string
  location: string
  website?: string
  social?: {
    wechat?: string
    qq?: string
    github?: string
    twitter?: string
  }
  stats?: {
    posts: number
    followers: number
    following: number
    likes: number
  }
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'auto'
  language: string
  notification: {
    email: boolean
    push: boolean
    sound: boolean
    like: boolean
    comment: boolean
    follow: boolean
    system: boolean
  }
  privacy: {
    showOnlineStatus: boolean
    allowSearch: boolean
    allowFollow: boolean
    showEmail: boolean
    showPhone: boolean
    showPosts: 'public' | 'followers' | 'private'
    showLikes: 'public' | 'followers' | 'private'
  }
  security: {
    twoFactorEnabled: boolean
    loginNotify: boolean
    deviceManage: boolean
  }
}

// 应用配置类型
export interface AppConfig {
  appName: string
  version: string
  copyright: string
  description: string
  keywords: string[]

  features: {
    enableRegister: boolean
    enableSocialLogin: boolean
    enableUpload: boolean
    enableComments: boolean
    enableLikes: boolean
    enableShares: boolean
    enableSearch: boolean
  }

  limits: {
    maxUploadSize: number
    maxPostsPerDay: number
    maxCommentsPerPost: number
    maxFollowers: number
    maxFollowing: number
  }

  register: {
    requireEmail: boolean
    requirePhone: boolean
    requireInviteCode: boolean
    requireVerification: boolean
    minPasswordLength: number
    maxPasswordLength: number
    allowedUsernameChars: string
  }

  upload: {
    allowedTypes: string[]
    maxSize: number
    maxWidth?: number
    maxHeight?: number
    maxCount: number
  }

  security: {
    tokenExpire: number
    refreshTokenExpire: number
    maxLoginAttempts: number
    passwordHistory: number
  }

  social: {
    wechat: boolean
    qq: boolean
    github: boolean
    google: boolean
  }
}

// 通知类型
export interface Notification {
  id: number
  type: 'system' | 'message' | 'like' | 'comment' | 'follow' | 'mention' | 'share'
  title: string
  content: string
  read: boolean
  sender?: {
    id: number
    username: string
    avatar?: string
  }
  target?: {
    type: 'post' | 'comment' | 'user'
    id: number
    title?: string
  }
  metadata?: Record<string, any>
  createdAt: string
  updatedAt: string
}

// 系统状态类型
export interface SystemStatus {
  onlineUsers: number
  totalPosts: number
  totalUsers: number
  totalComments: number
  totalLikes: number
  serverLoad: number
  memoryUsage: number
  uptime: number
  lastUpdated: string
}

// 文章/内容相关类型
export interface Post {
  id: number
  title: string
  content: string
  summary?: string
  coverImage?: string
  author: {
    id: number
    username: string
    avatar?: string
    nickname?: string
  }
  tags: string[]
  category?: string
  status: 'draft' | 'published' | 'hidden' | 'deleted'
  visibility: 'public' | 'followers' | 'private'
  likes: number
  comments: number
  shares: number
  views: number
  isLiked?: boolean
  isCollected?: boolean
  createdAt: string
  updatedAt: string
  publishedAt?: string
}

export interface Comment {
  id: number
  content: string
  author: {
    id: number
    username: string
    avatar?: string
    nickname?: string
  }
  postId: number
  parentId?: number
  replies: Comment[]
  likes: number
  isLiked?: boolean
  createdAt: string
  updatedAt: string
}

// 搜索相关类型
export interface SearchResult {
  users: User[]
  posts: Post[]
  tags: string[]
  total: {
    users: number
    posts: number
    tags: number
  }
}

// 验证相关类型
export interface VerificationRequest {
  type: 'email' | 'sms'
  target: string
  purpose: 'register' | 'login' | 'reset_password' | 'change_phone'
}

export interface VerificationResponse {
  success: boolean
  message: string
  expiresIn?: number
}

// 文件上传相关类型（统一）
export interface UploadResponse {
  url: string
}

// 错误类型
export interface ApiError {
  code: string | number
  message: string
  details?: Record<string, any>
  timestamp?: number
}

// 通用工具类型等等 ...
