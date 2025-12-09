<template>
  <div class="image-gallery">
    <div class="gallery-grid" :class="`grid-${images.length}`">
      <div v-for="(image, index) in images" :key="index" class="gallery-item" @click="handleImageClick(index)">
        <el-image :src="image" fit="cover" class="gallery-image" :preview-src-list="previewImages"
          :initial-index="index" hide-on-click-modal>
          <template #error>
            <div class="image-error">
              <el-icon>
                <Picture />
              </el-icon>
              <span>图片加载失败</span>
            </div>
          </template>

          <template #placeholder>
            <div class="image-loading">
              <el-icon class="loading-icon">
                <Loading />
              </el-icon>
            </div>
          </template>
        </el-image>

        <!-- 多图时的数字标识 -->
        <div v-if="images.length > 1 && index === 0" class="image-count">
          +{{ images.length - 1 }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Picture, Loading } from '@element-plus/icons-vue'

interface Props {
  images: string[]
}

const props = defineProps<Props>()

const previewImages = computed(() => {
  return props.images.filter(img => img.startsWith('http') || img.startsWith('data:'))
})

const handleImageClick = (index: number) => {
  // 点击图片的逻辑，Element Plus 的预览功能会自动处理
  console.log('点击图片:', index)
}
</script>

<style scoped lang="scss">
.image-gallery {
  .gallery-grid {
    display: grid;
    gap: 4px;
    border-radius: 8px;
    overflow: hidden;

    // 单张图片
    &.grid-1 {
      grid-template-columns: 1fr;

      .gallery-image {
        height: 200px;
      }
    }

    // 两张图片
    &.grid-2 {
      grid-template-columns: 1fr 1fr;

      .gallery-image {
        height: 150px;
      }
    }

    // 三张图片
    &.grid-3 {
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;

      .gallery-item:first-child {
        grid-column: 1 / -1;
        grid-row: 1 / 2;

        .gallery-image {
          height: 160px;
        }
      }

      .gallery-item:not(:first-child) {
        .gallery-image {
          height: 80px;
        }
      }
    }

    // 四张及以上图片
    &.grid-4,
    &.grid-5,
    &.grid-6,
    &.grid-7,
    &.grid-8,
    &.grid-9 {
      grid-template-columns: repeat(3, 1fr);

      .gallery-image {
        height: 100px;
      }
    }
  }

  .gallery-item {
    position: relative;
    cursor: pointer;
    transition: transform 0.3s;

    &:hover {
      transform: scale(0.98);
    }

    .gallery-image {
      width: 100%;
      object-fit: cover;
      border-radius: 4px;
    }

    .image-error,
    .image-loading {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #f5f7fa;
      color: #c0c4cc;
      border-radius: 4px;

      .el-icon {
        font-size: 24px;
        margin-bottom: 8px;
      }

      span {
        font-size: 12px;
      }
    }

    .image-loading {
      .loading-icon {
        animation: rotate 1s linear infinite;
      }
    }

    .image-count {
      position: absolute;
      top: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.6);
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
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

// 移动端适配
@media (max-width: 768px) {
  .gallery-grid {
    &.grid-1 .gallery-image {
      height: 180px !important;
    }

    &.grid-2 .gallery-image {
      height: 120px !important;
    }

    &.grid-3 .gallery-image {
      height: 140px !important;
    }

    &.grid-3 .gallery-item:not(:first-child) .gallery-image {
      height: 70px !important;
    }

    &.grid-4 .gallery-image,
    &.grid-5 .gallery-image,
    &.grid-6 .gallery-image,
    &.grid-7 .gallery-image,
    &.grid-8 .gallery-image,
    &.grid-9 .gallery-image {
      height: 80px !important;
    }
  }
}
</style>