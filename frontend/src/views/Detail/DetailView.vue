<template>
  <MobileLayout :title="post?.title || '内容详情'" show-back @back="handleBack">
    <template #header-right>
      <el-dropdown v-if="post" trigger="click" @command="handleCommand">
        <el-button link>
          <el-icon>
            <MoreFilled />
          </el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-if="isAuthor" command="edit" :icon="Edit">
              编辑
            </el-dropdown-item>
            <el-dropdown-item v-if="isAuthor" command="delete" :icon="Delete">
              删除
            </el-dropdown-item>
            <el-dropdown-item command="share" :icon="Share">
              分享
            </el-dropdown-item>
            <el-dropdown-item command="report" :icon="Warning">
              举报
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>

    <div class="detail-container" v-loading="loading">
      <!-- 内容区域 -->
      <div v-if="post" class="detail-content">
        <!-- 作者信息 -->
        <div class="author-section">
          <UserAvatar :avatar="post.author.avatar" :username="post.author.username" size="large" clickable
            @click="handleUserClick(post.author.id)" />
          <div class="author-info">
            <div class="author-name">{{ post.author.username }}</div>
            <div class="post-time">{{ formatTime(post.createdAt) }}</div>
          </div>
          <el-button v-if="!isAuthor" type="primary" size="small" link>
            关注
          </el-button>
        </div>

        <!-- 内容主体 -->
        <div class="content-section">
          <h1 v-if="post.title" class="post-title">{{ post.title }}</h1>
          <div class="post-content">
            {{ post.content }}
          </div>

          <!-- 图片展示 -->
          <ImageGallery v-if="post.images && post.images.length" :images="post.images" class="post-gallery" />

          <!-- 标签 -->
          <div v-if="post.tags && post.tags.length" class="tags-section">
            <el-tag v-for="tag in post.tags" :key="tag" size="small" effect="plain" class="post-tag"
              @click="handleTagClick(tag)">
              #{{ tag }}
            </el-tag>
          </div>
        </div>

        <!-- 互动数据 -->
        <div class="stats-section">
          <div class="stats-grid">
            <div class="stat-item">
              <el-icon>
                <View />
              </el-icon>
              <span class="stat-value">{{ viewCount }}</span>
              <span class="stat-label">浏览</span>
            </div>
            <div class="stat-item">
              <el-icon>
                <Star />
              </el-icon>
              <span class="stat-value">{{ post.likeCount }}</span>
              <span class="stat-label">点赞</span>
            </div>
            <div class="stat-item">
              <el-icon>
                <ChatDotRound />
              </el-icon>
              <span class="stat-value">{{ post.commentCount }}</span>
              <span class="stat-label">评论</span>
            </div>
            <div class="stat-item">
              <el-icon>
                <Share />
              </el-icon>
              <span class="stat-value">{{ shareCount }}</span>
              <span class="stat-label">分享</span>
            </div>
          </div>
        </div>

        <!-- 互动操作 -->
        <div class="actions-section">
          <el-button :type="isLiked ? 'primary' : 'default'" :icon="isLiked ? StarFilled : Star" circle
            @click="handleLike">
            <template #default>
              <span class="action-text">{{ post.likeCount }}</span>
            </template>
          </el-button>

          <el-button type="default" :icon="ChatDotRound" circle @click="scrollToComments">
            <template #default>
              <span class="action-text">{{ post.commentCount }}</span>
            </template>
          </el-button>

          <el-button type="default" :icon="Collection" circle @click="handleCollect">
            <template #default>
              <span class="action-text">{{ collectCount }}</span>
            </template>
          </el-button>

          <el-button type="default" :icon="Share" circle @click="handleShare" />
        </div>

        <!-- 评论区域 -->
        <CommentSection :post-id="post.id" :comments="comments" @comment-added="handleCommentAdded"
          @comment-deleted="handleCommentDeleted" />

        <!-- 相关推荐 -->
        <RelatedPosts v-if="relatedPosts.length" :posts="relatedPosts" class="related-section" />
      </div>

      <!-- 空状态 -->
      <div v-else-if="!loading" class="empty-state">
        <el-empty description="内容不存在或已被删除">
          <el-button type="primary" @click="handleBack">返回首页</el-button>
        </el-empty>
      </div>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  MoreFilled,
  Edit,
  Delete,
  Share,
  Warning,
  View,
  Star,
  StarFilled,
  ChatDotRound,
  Collection
} from '@element-plus/icons-vue'
import { usePostsStore } from '../../stores/posts'
import { useAuthStore } from '../../stores/auth'
import MobileLayout from '../../components/Layout/MobileLayout.vue'
import UserAvatar from '../../components/Common/UserAvatar.vue'
import ImageGallery from '../../components/Common/ImageGallery.vue'
import CommentSection from '../../components/Comment/CommentSection.vue'
import RelatedPosts from '../../components/Common/RelatedPosts.vue'
import type { Post, Comment } from '../../types'

const route = useRoute()
const router = useRouter()
const postsStore = usePostsStore()
const authStore = useAuthStore()

// 响应式数据
const loading = ref(true)
const post = ref<Post | null>(null)
const isLiked = ref(false)
const isCollected = ref(false)
const viewCount = ref(0)
const shareCount = ref(0)
const collectCount = ref(0)
const comments = ref<Comment[]>([])
const relatedPosts = ref<Post[]>([])

// 计算属性
const isAuthor = computed(() => {
  return post.value && authStore.user?.id === post.value.author.id
})

// 方法
const handleBack = () => {
  router.back()
}

const handleCommand = async (command: string) => {
  switch (command) {
    case 'edit':
      if (post.value) {
        router.push(`/editor/${post.value.id}`)
      }
      break

    case 'delete':
      if (post.value) {
        await handleDelete()
      }
      break

    case 'share':
      handleShare()
      break

    case 'report':
      handleReport()
      break
  }
}

const handleDelete = async () => {
  if (!post.value) return

  try {
    await ElMessageBox.confirm(
      '确定要删除这条内容吗？此操作不可恢复。',
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await postsStore.deletePost(post.value.id)
    ElMessage.success('删除成功')
    router.push('/')
  } catch {
    // 用户取消删除
  }
}

const handleLike = () => {
  if (!authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  isLiked.value = !isLiked.value
  if (post.value) {
    const change = isLiked.value ? 1 : -1
    postsStore.updatePost(post.value.id, {
      likeCount: post.value.likeCount + change
    })
  }
}

const handleCollect = () => {
  if (!authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    return
  }

  isCollected.value = !isCollected.value
  collectCount.value += isCollected.value ? 1 : -1
  ElMessage.success(isCollected.value ? '收藏成功' : '取消收藏')
}

const handleShare = () => {
  // 模拟分享功能
  if (navigator.share) {
    navigator.share({
      title: post.value?.title || '分享内容',
      text: post.value?.content,
      url: window.location.href
    })
  } else {
    // 备用方案：复制链接
    navigator.clipboard.writeText(window.location.href)
    ElMessage.success('链接已复制到剪贴板')
  }
  shareCount.value++
}

const handleReport = () => {
  ElMessage.info('举报功能开发中...')
}

const handleUserClick = (userId: string) => {
  // 跳转到用户主页
  ElMessage.info(`跳转到用户 ${userId} 的主页`)
}

const handleTagClick = (tag: string) => {
  // 跳转到标签搜索页
  ElMessage.info(`搜索标签: ${tag}`)
}

const scrollToComments = () => {
  const commentSection = document.querySelector('.comment-section')
  commentSection?.scrollIntoView({ behavior: 'smooth' })
}

const handleCommentAdded = (newComment: Comment) => {
  comments.value.unshift(newComment)
  if (post.value) {
    postsStore.updatePost(post.value.id, {
      commentCount: post.value.commentCount + 1
    })
  }
}

const handleCommentDeleted = (commentId: string) => {
  comments.value = comments.value.filter(comment => comment.id !== commentId)
  if (post.value) {
    postsStore.updatePost(post.value.id, {
      commentCount: Math.max(0, post.value.commentCount - 1)
    })
  }
}

const formatTime = (timeString: string) => {
  const date = new Date(timeString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) { // 1分钟内
    return '刚刚'
  } else if (diff < 3600000) { // 1小时内
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) { // 1天内
    return `${Math.floor(diff / 3600000)}小时前`
  } else if (diff < 604800000) { // 1周内
    return `${Math.floor(diff / 86400000)}天前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

// 加载数据
const loadData = async () => {
  const postId = route.params.id as string
  if (!postId) {
    loading.value = false
    return
  }

  try {
    loading.value = true

    // 加载文章详情
    const postData = await postsStore.fetchPost(postId)
    post.value = postData

    // 模拟加载评论
    comments.value = [
      {
        id: '1',
        content: '这篇文章写得真好！',
        author: {
          id: '2',
          username: '热心网友',
          email: 'user@example.com',
          avatar: 'https://via.placeholder.com/40x40/4CAF50/FFFFFF',
          createdAt: '2023-01-01T00:00:00Z'
        },
        postId: postId,
        createdAt: '2023-11-20T14:30:00Z',
        likeCount: 2
      },
      {
        id: '2',
        content: '学到了很多新知识，感谢分享！',
        author: {
          id: '3',
          username: '学习者',
          email: 'learner@example.com',
          avatar: 'https://via.placeholder.com/40x40/2196F3/FFFFFF',
          createdAt: '2023-01-01T00:00:00Z'
        },
        postId: postId,
        createdAt: '2023-11-20T15:45:00Z',
        likeCount: 0
      }
    ]

    // 模拟加载相关推荐
    relatedPosts.value = postsStore.posts
      .filter(p => p.id !== postId)
      .slice(0, 3)

    // 模拟统计数据
    viewCount.value = Math.floor(Math.random() * 1000) + 100
    shareCount.value = Math.floor(Math.random() * 50)
    collectCount.value = Math.floor(Math.random() * 30)

  } catch (error) {
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.detail-container {
  min-height: 100vh;
  background: white;
}

.detail-content {
  padding: 0 16px 20px;
}

.author-section {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid var(--border-color);

  .author-info {
    flex: 1;
    margin-left: 12px;

    .author-name {
      font-weight: 600;
      font-size: 16px;
      margin-bottom: 4px;
    }

    .post-time {
      font-size: 12px;
      color: #909399;
    }
  }
}

.content-section {
  padding: 20px 0;

  .post-title {
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 16px 0;
    line-height: 1.4;
    color: var(--text-color);
  }

  .post-content {
    font-size: 16px;
    line-height: 1.6;
    color: #606266;
    margin-bottom: 20px;
    white-space: pre-wrap;
  }

  .post-gallery {
    margin-bottom: 20px;
  }

  .tags-section {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .post-tag {
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background: var(--primary-color);
        color: white;
      }
    }
  }
}

.stats-section {
  padding: 16px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;

      .el-icon {
        font-size: 20px;
        color: #909399;
      }

      .stat-value {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-color);
      }

      .stat-label {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

.actions-section {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid var(--border-color);

  .el-button {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    border: none;
    background: transparent;

    .action-text {
      font-size: 12px;
    }

    &:hover {
      background: #f5f7fa;
    }
  }
}

.related-section {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
}

// 移动端适配
@media (max-width: 768px) {
  .detail-content {
    padding: 0 12px 20px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 12px !important;
  }

  .post-title {
    font-size: 18px !important;
  }

  .post-content {
    font-size: 15px !important;
  }
}
</style>