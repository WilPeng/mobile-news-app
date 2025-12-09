<template>
  <div class="mobile-layout">
    <el-container class="mobile-container">
      <el-header class="app-header" v-if="showHeader">
        <div class="header-content">
          <div class="header-left">
            <slot name="header-left">
              <el-button v-if="showBack" link @click="handleBack" class="back-button">
                <el-icon>
                  <ArrowLeft />
                </el-icon>
              </el-button>
            </slot>
          </div>
          <div class="header-title">
            <slot name="title">
              {{ title }}
            </slot>
          </div>
          <div class="header-right">
            <slot name="header-right"></slot>
          </div>
        </div>
      </el-header>

      <el-main class="app-main">
        <slot></slot>
      </el-main>

      <el-footer class="app-footer" v-if="showFooter">
        <slot name="footer"></slot>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'

interface Props {
  title?: string
  showHeader?: boolean
  showFooter?: boolean
  showBack?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '',
  showHeader: true,
  showFooter: false,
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
.mobile-layout {
  background-color: var(--background-color);
}

.mobile-container {
  max-width: 480px;
  margin: 0 auto;
  background: white;
  min-height: 100vh;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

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

  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .header-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-color);
  }

  .back-button {
    font-size: 18px;
    color: var(--text-color);
  }
}

.app-main {
  padding: 0;
  min-height: calc(100vh - 50px);
}

.app-footer {
  height: auto;
  padding: 0;
  border-top: 1px solid var(--border-color);
  position: sticky;
  bottom: 0;
  background: white;
}
</style>