<template>
  <el-header class="app-header">
    <div class="header-content">
      <div class="header-left">
        <slot name="left">
          <el-button v-if="showBack" link @click="handleBack">
            <el-icon>
              <ArrowLeft />
            </el-icon>
          </el-button>
        </slot>
      </div>

      <div class="header-center">
        <slot name="center">
          <span class="header-title">{{ title }}</span>
        </slot>
      </div>

      <div class="header-right">
        <slot name="right"></slot>
      </div>
    </div>
  </el-header>
</template>

<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'

interface Props {
  title?: string
  showBack?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '',
  showBack: false
})

const emit = defineEmits<{
  back: []
}>()

const handleBack = () => {
  emit('back')
}
</script>

<style scoped lang="scss">
.app-header {
  height: 50px;
  padding: 0 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  background: white;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  .header-left,
  .header-right {
    flex: 1;
    display: flex;
    align-items: center;
  }

  .header-left {
    justify-content: flex-start;
  }

  .header-right {
    justify-content: flex-end;
    gap: 8px;
  }

  .header-center {
    flex: 2;
    display: flex;
    align-items: center;
    justify-content: center;

    .header-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-color);
    }
  }
}

// 移动端适配
@media (max-width: 768px) {
  .app-header {
    padding: 0 12px;
  }
}
</style>