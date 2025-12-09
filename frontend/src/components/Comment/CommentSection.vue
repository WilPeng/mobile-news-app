<template>
  <div class="comment-section">
    <div class="comment-header">
      <h3 class="comment-title">评论</h3>
      <span class="comment-count">{{ comments.length }} 条评论</span>
    </div>

    <!-- 评论输入框 -->
    <div v-if="authStore.isAuthenticated" class="comment-input-section">
      <UserAvatar
        :avatar="authStore.user?.avatar"
        :username="authStore.user?.username"
        size="small"
      />
      <div class="input-container">
        <el-input
          v-model="newComment"
          type="textarea"
          :rows="2"
          placeholder="写下你的评论..."
          :maxlength="500"
          show-word-limit
          resize="none"
        />
        <div class="input-actions">
          <el-button 
            type="primary" 
            size="small" 
            :disabled="!newComment.trim()"
            @click="submitComment"
          >
            发布
          </el-button>
        </div>
      </div>
    </div>
    <div v-else class="comment-login-prompt">
      <el-button type="primary" link @click="handleLogin">
        登录后即可评论
      </el-button>
    </div>

    <!-- 评论列表 -->
    <div class="comments-list">
      <div
        v-for="comment in comments"
        :key="comment.id"
        class="comment-item"
      >
        <UserAvatar
          :avatar="comment.author.avatar"
          :username="comment.author.username"
          size="small"
          clickable
          @click="handleUserClick(comment.author.id)"
        />
        
        <div class="comment-content">
          <div class="comment-header">
            <span class="comment-author">{{ comment.author.username }}</span>
            <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
          </div>
          
          <div class="comment-text">
            {{ comment.content }}
          </div>
          
          <div class="comment-actions">
            <el-button
              link
              size="small"
              :icon="Star"
              @click="handleLikeComment(comment.id)"
            >
              {{ comment.likeCount || 0 }}
            </el-button>
            
            <el-button
              v-if="isCommentAuthor(comment)"
              link
              size="small"
              :icon="Delete"
              @click="handleDeleteComment(comment.id)"
            >
              删除
            </el-button>
            
            <el-button
              link
              size="small"
              :icon="ChatDotRound"
              @click="handleReply(comment)"
            >
              回复
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="comments.length === 0" class="empty-comments">
        <el-empty description="暂无评论" :image-size="80">
          <el-button type="primary" @click="handleLogin" v-if="!authStore.isAuthenticated">
            登录发表第一条评论
          </el-button>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Star, Delete, ChatDotRound } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import UserAvatar from '../../components/Common/UserAvatar.vue'
import type { Comment } from '../../types'

interface Props {
  postId: string
  comments: Comment[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'comment-added': [comment: Comment]
  'comment-deleted': [commentId: string]
}>()

const router = useRouter()
const authStore = useAuthStore()

const newComment = ref('')
const loading = ref(false)

const isCommentAuthor = (comment: Comment) => {
  return authStore.user?.id === comment.author.id
}

const handleLogin = () => {
  router.push('/login')
}

const handleUserClick = (userId: string) => {
  // 跳转到用户主页
  console.log('跳转到用户:', userId)
}

const submitComment = async () => {
  if (!newComment.value.trim()) return

  loading.value = true
  try {
    // 模拟提交评论
    const comment: Comment = {
      id: Date.now().toString(),
      content: newComment.value.trim(),
      author: authStore.user!,
      postId: props.postId,
      createdAt: new Date().toISOString(),
      likeCount: 0
    }

    emit('comment-added', comment)
    newComment.value = ''
    ElMessage.success('评论发布成功')
  } catch (error) {
    ElMessage.error('评论发布失败')
  } finally {
    loading.value = false
  }
}

const handleLikeComment = (commentId: string) => {
  if (!authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    return
  }
  ElMessage.info('点赞评论')
}

const handleDeleteComment = async (commentId: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条评论吗？',
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    emit('comment-deleted', commentId)
    ElMessage.success('评论删除成功')
  } catch {
    // 用户取消删除
  }
}

const handleReply = (comment: Comment) => {
  if (!authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    return
  }
  newComment.value = `@${comment.author.username} `
  // 这里可以添加更复杂的回复逻辑
}

const formatTime = (timeString: string) => {
  const date = new Date(timeString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}
</script>

<style scoped lang="scss">
.comment-section {
  padding: 20px 0;
  
  .comment-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    .comment-title {
      font-size: 18px;
      font-weight: 600;
      margin: 0;
      color: var(--text-color);
    }
    
    .comment-count {
      font-size: 14px;
      color: #909399;
    }
  }
}

.comment-input-section {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  
  .input-container {
    flex: 1;
    
    .input-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }
  }
}

.comment-login-prompt {
  text-align: center;
  padding: 20px;
  margin-bottom: 24px;
  background: #f5f7fa;
  border-radius: 8px;
}

.comments-list {
  .comment-item {
    display: flex;
    gap: 12px;
    padding: 16px 0;
    border-bottom: 1px solid var(--border-color);
    
    &:last-child {
      border-bottom: none;
    }
    
    .comment-content {
      flex: 1;
      
      .comment-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        
        .comment-author {
          font-weight: 600;
          font-size: 14px;
          color: var(--text-color);
        }
        
        .comment-time {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .comment-text {
        font-size: 14px;
        line-height: 1.5;
        color: #606266;
        margin-bottom: 8px;
        white-space: pre-wrap;
      }
      
      .comment-actions {
        display: flex;
        gap: 16px;
        
        .el-button {
          padding: 0;
          height: auto;
          font-size: 12px;
          color: #909399;
          
          &:hover {
            color: var(--primary-color);
          }
        }
      }
    }
  }
  
  .empty-comments {
    padding: 40px 0;
  }
}

// 移动端适配
@media (max-width: 768px) {
  .comment-section {
    padding: 16px 0;
  }
  
  .comment-item {
    padding: 12px 0 !important;
  }
  
  .comment-actions {
    gap: 12px !important;
  }
}
</style>