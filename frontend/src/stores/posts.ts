import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Post, PaginationParams, PaginationResponse, CreatePostForm } from '@/types'

export const usePostsStore = defineStore('posts', () => {
  const posts = ref([])
  const currentPost = ref<Post | null>(null)
  const loading = ref(false)
  const hasMore = ref(true)

  const setPosts = (newPosts: Post[]) => {
    posts.value = newPosts
  }

  const addPosts = (newPosts: Post[]) => {
    posts.value.push(...newPosts)
  }

  const setCurrentPost = (post: Post) => {
    currentPost.value = post
  }

  const updatePost = (postId: string, updatedPost: Partial<Post>) => {
    const index = posts.value.findIndex(post => post.id === postId)
    if (index !== -1) {
      posts.value[index] = { ...posts.value[index], ...updatedPost } as Post
    }
    if (currentPost.value?.id === postId) {
      currentPost.value = { ...currentPost.value, ...updatedPost } as Post
    }
  }

  const deletePost = (postId: string) => {
    posts.value = posts.value.filter(post => post.id !== postId)
    if (currentPost.value?.id === postId) {
      currentPost.value = null
    }
  }

  const createPost = async (postData: CreatePostForm): Promise<Post> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newPost: Post = {
          id: Date.now().toString(),
          title: postData.title,
          content: postData.content,
          images: postData.images,
          author: mockUser,
          tags: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          likeCount: 0,
          commentCount: 0
        }
        posts.value.unshift(newPost)
        resolve(newPost)
      }, 500)
    })
  }

  const fetchPosts = async (params: PaginationParams): Promise<PaginationResponse<Post>> => {
    loading.value = true
    return new Promise((resolve) => {
      setTimeout(() => {
        const start = (params.page - 1) * params.pageSize
        const end = start + params.pageSize
        const paginatedPosts = mockPosts.slice(start, end)

        resolve({
          list: paginatedPosts,
          total: mockPosts.length,
          page: params.page,
          pageSize: params.pageSize
        })
        loading.value = false
      }, 800)
    })
  }

  const fetchPost = async (id: string): Promise<Post> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const post = mockPosts.find(p => p.id === id)
        if (post) {
          currentPost.value = post
          resolve(post)
        } else {
          reject(new Error('Post not found'))
        }
      }, 500)
    })
  }

  return {
    posts,
    currentPost,
    loading,
    hasMore,
    setPosts,
    addPosts,
    setCurrentPost,
    updatePost,
    deletePost,
    createPost,
    fetchPosts,
    fetchPost
  }
})