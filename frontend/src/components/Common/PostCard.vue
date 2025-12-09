<template>
  <el-card class="post-card" shadow="hover">
    <template #header>
      <div class="post-header">
        <div class="user-info">
          <el-avatar :size="36" :src="post.author.avatar" />
          <div class="user-details">
            <div class="username">{{ post.author.username }}</div>
            <div class="time">{{ formatTime(post.createdAt) }}</div>
          </div>
        </div>
        <el-button v-if="showActions" link @click="handleEdit" v-show="isAuthor">
          <el-icon>
            <Edit />
          </el-icon>
        </el-button>
      </div>
    </template>

    <div class="post-content">
      <h3 class="post-title" v-if="post.title">{{ post.title }}</h3>
      <p class="post-text">{{ post.content }}</p>

      <div class="post-images" v-if="post.images && post.images.length">
        <el-image v-for="(image, index) in post.images" :key="index" :src="image" :preview-src-list="post.images"
          fit="cover" class="post-image" />
      </div>

      <div class="post-tags" v-if="post.tags && post.tags.length">
        <el-tag v-for="tag in post.tags" :key="tag" size="small" class="post-tag">
          {{ tag }}
        </el-tag>
      </div>
    </div>

    <template #footer>
      <div class="post-footer">
        <div class="post-stats">
          <span class="stat-item">
            <el-icon>
              <Star />
            </el-icon>
            {{ post.likeCount }}
          </span>
          <span class="stat-item">
            <el-icon>
              <ChatDotRound />
            </el-icon>
            {{ post.commentCount }}
          </span>
        </div>
        <el-button link @click="handleViewDetail">查看详情</el-button>
      </div>
    </template>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import type { Post } from '../../types'
import { Edit, Star, ChatDotRound } from '@element-plus/icons-vue'

interface Props {
  post: Post
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: false
})

const emit = defineEmits<{
  edit: [post: Post]
}>()

const router = useRouter()
const authStore = useAuthStore()

const isAuthor = computed(() => {
  return authStore.user?.id === props.post.author.id
})

const formatTime = (timeString: string) => {
  return new Date(timeString).toLocaleDateString('zh-CN')
}

const handleEdit = () => {
  emit('edit', props.post)
}

const handleViewDetail = () => {
  router.push(`/detail/${props.post.id}`)
}
</script>

<style scoped lang="scss">
.post-card {
  margin-bottom: 16px;
  border: none;
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-color);
  }

  :deep(.el-card__body) {
    padding: 16px;
  }

  :deep(.el-card__footer) {
    padding: 12px 16px;
    border-top: 1px solid var(--border-color);
  }
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .user-info {
    display: flex;
    align-items: center;
    gap: 8px;

    .user-details {
      .username {
        font-weight: 600;
        font-size: 14px;
      }

      .time {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

.post-content {
  .post-title {
    margin: 0 0 8px 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--text-color);
  }

  .post-text {
    margin: 0 0 12px 0;
    line-height: 1.5;
    color: #606266;
  }

  .post-images {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 8px;
    margin-bottom: 12px;

    .post-image {
      width: 100%;
      height: 120px;
      border-radius: 8px;
      object-fit: cover;
    }
  }

  .post-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;

    .post-tag {
      margin-right: 4px;
    }
  }
}

.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .post-stats {
    display: flex;
    gap: 16px;

    .stat-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: #909399;

      .el-icon {
        font-size: 14px;
      }
    }
  }
}
</style>