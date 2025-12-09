<template>
  <div class="loading-container" :class="{ fullscreen: fullscreen }">
    <div class="loading-content">
      <div class="loading-spinner">
        <el-icon class="loading-icon" :size="size">
          <Loading />
        </el-icon>
      </div>

      <div v-if="text" class="loading-text">
        {{ text }}
      </div>

      <div v-if="showProgress && progress !== undefined" class="loading-progress">
        <el-progress :percentage="progress" :stroke-width="6" :show-text="false" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue'

interface Props {
  text?: string
  size?: number
  fullscreen?: boolean
  showProgress?: boolean
  progress?: number
}

withDefaults(defineProps<Props>(), {
  size: 32,
  fullscreen: false,
  showProgress: false
})
</script>

<style scoped lang="scss">
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.9);
    z-index: 9999;
  }
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.loading-spinner {
  .loading-icon {
    animation: rotate 1s linear infinite;
    color: var(--primary-color);
  }
}

.loading-text {
  font-size: 14px;
  color: #606266;
}

.loading-progress {
  width: 120px;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>