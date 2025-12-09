<template>
  <MobileLayout title="资讯" :show-header="true">
    <!-- 左侧显示登录用户名 -->
    <template #header-left>
      <span class="username">
        {{ authStore.user?.username || '' }}
      </span>
    </template>

    <!-- 右侧创建文章按钮 -->
    <template #header-right>
      <el-button link @click="handleCreatePost">
        <el-icon>
          <Edit />
        </el-icon>
      </el-button>
    </template>

    <div class="feed-container">
      <!-- 下拉刷新 -->
      <div class="pull-refresh" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
        <div class="refresh-indicator" :style="{ height: pullDistance + 'px' }">
          <div class="refresh-content" v-if="pullDistance > 0">
            <el-icon v-if="!refreshing" :size="20">
              <ArrowDown v-if="pullDistance < 80" />
              <ArrowUp v-else />
            </el-icon>
            <el-icon v-if="refreshing" class="loading" :size="20">
              <Loading />
            </el-icon>
            <span class="refresh-text">
              {{ getRefreshText() }}
            </span>
          </div>
        </div>

        <!-- 内容区域 -->
        <div class="feed-content">
          <div v-if="!loaded">
            <el-skeleton rows="3" animated />
          </div>

          <div v-else>
            <!-- 空状态 -->
            <div v-if="posts.length === 0 && !loading" class="empty-state">
              <el-empty description="暂无内容">
                <el-button type="primary" @click="handleCreatePost">
                  发布第一条动态
                </el-button>
              </el-empty>
            </div>

            <!-- 文章列表 -->
            <div v-else class="posts-list">
              <PostCard v-for="post in posts" :key="post.postId" :post="post" :show-actions="true"
                @edit="handleEditPost" />
            </div>

            <!-- 加载更多 -->
            <div v-if="loading" class="loading-more">
              <el-icon class="loading-icon">
                <Loading />
              </el-icon>
              <span>加载中...</span>
            </div>

            <div v-else-if="!hasMore && posts.length" class="no-more">
              <span>没有更多内容了</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Edit, ArrowDown, ArrowUp, Loading } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import MobileLayout from '@/components/Layout/MobileLayout.vue'
import PostCard from '@/components/Common/PostCard.vue'
import api from '@/services/api'
import type { Post } from '@/types'

const router = useRouter()
const authStore = useAuthStore()
const postsStore = usePostsStore()

// --------------------
// 响应式数据
// --------------------
const loading = ref(false)
const refreshing = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const pageSize = 10
const loaded = ref(false) // ⭐ 加载完成状态

// 下拉刷新相关
const pullStartY = ref(0)
const pullDistance = ref(0)
const isPulling = ref(false)

// 计算属性
const posts = postsStore.posts

// --------------------
// 帖子操作
// --------------------
const handleCreatePost = () => {
  if (!authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  router.push('/editor')
}

const handleEditPost = (post: Post) => {
  if (post.author.username !== authStore.user?.username) {
    ElMessage.warning('只能编辑自己的内容')
    return
  }
  router.push(`/editor/${post.postId}`)
}

// --------------------
// 获取帖子列表
// --------------------
const mapApiPostToPost = (apiPost: any): Post => ({
  postId: apiPost.postId,
  title: apiPost.title,
  createdAt: apiPost.createdAt,
  author: {
    username: apiPost.author,
    id: apiPost.authorId ?? undefined,
    avatar: apiPost.avatar ?? ''
  },
  content: apiPost.content?.filter((c: any) => c.type === 'text').map((c: any) => c.data).join('\n') ?? '',
  images: apiPost.content?.filter((c: any) => c.type === 'image').map((c: any) => c.url) ?? [],
  likeCount: apiPost.likeCount,
  commentCount: apiPost.commentCount,
  tags: apiPost.tags ?? []
})

const loadPosts = async (page = 1, isRefresh = false) => {
  if (!authStore.token) return

  loading.value = true
  try {
    const res = await api.get('/posts', {
      params: { page, limit: pageSize, sort: 'desc' },
      headers: { Authorization: `Bearer ${authStore.token}` }
    })

    if (!res || !res.data) {
      console.warn('接口返回空数据')
      return
    }

    const apiPosts = res.data.data as any[]
    console.log('接口返回原始数据:', apiPosts)

    const list: Post[] = apiPosts.map(mapApiPostToPost)
    console.log('映射后的帖子列表:', list)

    if (isRefresh) postsStore.setPosts(list)
    else postsStore.addPosts(list)

    hasMore.value = list.length === pageSize
    currentPage.value = page
  } catch (err) {
    console.error('加载 feed 流失败', err)
    ElMessage.error('加载 feed 流失败')
  } finally {
    loading.value = false
    refreshing.value = false
    loaded.value = true
  }
}

// 下一页加载
const loadMore = () => {
  if (!loading.value && hasMore.value) loadPosts(currentPage.value + 1, false)
}

// --------------------
// 下拉刷新
// --------------------
const onTouchStart = (e: TouchEvent) => {
  if (refreshing.value || loading.value) return
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
  if (scrollTop === 0) {
    isPulling.value = true
    pullStartY.value = e.touches[0].pageY
    pullDistance.value = 0
  }
}

const onTouchMove = (e: TouchEvent) => {
  if (!isPulling.value) return
  const currentY = e.touches[0].pageY
  const distance = currentY - pullStartY.value
  if (distance > 0) {
    e.preventDefault()
    pullDistance.value = Math.min(distance, 120)
  }
}

const onTouchEnd = () => {
  if (!isPulling.value) return
  isPulling.value = false
  if (pullDistance.value >= 80) {
    refreshing.value = true
    pullDistance.value = 50
    handleRefresh()
  } else {
    pullDistance.value = 0
  }
}

const handleRefresh = () => loadPosts(1, true)
const getRefreshText = () => refreshing.value ? '刷新中...' : (pullDistance.value >= 80 ? '释放刷新' : '下拉刷新')

// --------------------
// 滚动加载
// --------------------
const handleScroll = () => {
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
  const windowHeight = window.innerHeight
  const scrollHeight = document.documentElement.scrollHeight
  if (scrollTop + windowHeight >= scrollHeight - 100) loadMore()
}

// --------------------
// 生命周期
// --------------------
onMounted(() => {
  setTimeout(() => {
    if (authStore.token) loadPosts(1, true)
  }, 0)

  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>



<style scoped lang="scss">
.username {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  padding-left: 5px;
}

.feed-container {
  min-height: 100vh;
  background-color: var(--background-color);
}

.pull-refresh {
  position: relative;
}

.refresh-indicator {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: height 0.3s ease;

  .refresh-content {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #909399;
    font-size: 14px;

    .loading {
      animation: rotate 1s linear infinite;
    }
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.feed-content {
  padding: 16px;

  .empty-state {
    padding: 60px 20px;
    text-align: center;
  }

  .posts-list {
    margin-bottom: 16px;
  }

  .loading-more,
  .no-more {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    color: #909399;
    font-size: 14px;

    .loading-icon {
      margin-right: 8px;
      animation: rotate 1s linear infinite;
    }
  }

  .no-more {
    color: #C0C4CC;
  }
}

// 移动端优化
@media (max-width: 768px) {
  .feed-content {
    padding: 12px;
  }
}
</style>