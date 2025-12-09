<template>
  <div class="related-posts">
    <div class="related-header">
      <h3 class="related-title">相关推荐</h3>
    </div>

    <div class="related-list">
      <div v-for="post in posts" :key="post.id" class="related-item" @click="handlePostClick(post.id)">
        <div class="related-content">
          <h4 class="related-post-title">{{ post.title || '无标题' }}</h4>
          <p class="related-post-excerpt">{{ getExcerpt(post.content) }}</p>
          <div class="related-post-meta">
            <span class="author">{{ post.author.username }}</span>
            <span class="time">{{ formatTime(post.createdAt) }}</span>
          </div>
        </div>

        <div v-if="post.images && post.images.length" class="related-image">
          <el-image :src="post.images[0]" fit="cover" class="post-thumbnail">
            <template #error>
              <div class="image-error">
                <el-icon>
                  <Picture />
                </el-icon>
              </div>
            </template>
          </el-image>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Picture } from '@element-plus/icons-vue'
import type { Post } from '@/types'

interface Props {
  posts: Post[]
}

const props = defineProps<Props>()

const router = useRouter()

const handlePostClick = (postId: string) => {
  router.push(`/detail/${postId}`)
}

const getExcerpt = (content: string, length: number = 60) => {
  if (!content) return ''
  return content.length > length ? content.substring(0, length) + '...' : content
}

const formatTime = (timeString: string) => {
  const date = new Date(timeString)
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped lang="scss">
.related-posts {
  .related-header {
    margin-bottom: 16px;

    .related-title {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
      color: var(--text-color);
    }
  }

  .related-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .related-item {
    display: flex;
    gap: 12px;
    padding: 12px;
    border-radius: 8px;
    background: #fafafa;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: #f0f2f5;
      transform: translateY(-2px);
    }

    .related-content {
      flex: 1;

      .related-post-title {
        font-size: 14px;
        font-weight: 600;
        margin: 0 0 8px 0;
        color: var(--text-color);
        line-height: 1.4;
      }

      .related-post-excerpt {
        font-size: 12px;
        color: #909399;
        margin: 0 0 8px 0;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .related-post-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .author,
        .time {
          font-size: 11px;
          color: #c0c4cc;
        }
      }
    }

    .related-image {
      width: 60px;
      height: 60px;
      flex-shrink: 0;

      .post-thumbnail {
        width: 100%;
        height: 100%;
        border-radius: 4px;
        object-fit: cover;
      }

      .image-error {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f5f7fa;
        color: #c0c4cc;
        border-radius: 4px;
      }
    }
  }
}

// 移动端适配
@media (max-width: 768px) {
  .related-item {
    padding: 10px !important;

    .related-image {
      width: 50px !important;
      height: 50px !important;
    }

    .related-post-title {
      font-size: 13px !important;
    }

    .related-post-excerpt {
      font-size: 11px !important;
    }
  }
}
</style>