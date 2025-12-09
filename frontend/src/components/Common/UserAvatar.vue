<template>
  <div class="user-avatar" @click="handleClick">
    <el-avatar :size="size" :src="avatar" :alt="username" :fit="fit">
      <template #default>
        <span class="avatar-text">{{ displayText }}</span>
      </template>
    </el-avatar>

    <!-- 在线状态指示器 -->
    <div v-if="showOnline && isOnline" class="online-indicator" :class="size" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  avatar?: string
  username?: string
  size?: number | 'small' | 'large' | 'default'
  showOnline?: boolean
  isOnline?: boolean
  fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'default',
  showOnline: false,
  isOnline: false,
  fit: 'cover',
  clickable: false
})

const emit = defineEmits<{
  click: []
}>()

const displayText = computed(() => {
  if (!props.username) return '用户'
  return props.username.charAt(0).toUpperCase()
})

const handleClick = () => {
  if (props.clickable) {
    emit('click')
  }
}
</script>

<style scoped lang="scss">
.user-avatar {
  position: relative;
  display: inline-block;

  .avatar-text {
    font-weight: 600;
    color: white;
  }
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 8px;
  height: 8px;
  background: #67c23a;
  border: 2px solid white;
  border-radius: 50%;

  &.small {
    width: 6px;
    height: 6px;
    bottom: 1px;
    right: 1px;
  }

  &.large {
    width: 10px;
    height: 10px;
    bottom: 3px;
    right: 3px;
  }
}

// 点击效果
.user-avatar {
  cursor: v-bind('clickable ? "pointer" : "default"');

  &:hover {
    opacity: v-bind('clickable ? "0.8" : "1"');
  }
}
</style>