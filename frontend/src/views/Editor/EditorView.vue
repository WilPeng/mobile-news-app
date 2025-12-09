<template>
  <MobileLayout :title="isEdit ? '编辑内容' : '发布内容'" show-back @back="handleBack">
    <template #header-right>
      <el-button type="primary" link :loading="submitting" @click="handleSubmit" :disabled="!form.content.trim()">
        {{ isEdit ? '更新' : '发布' }}
      </el-button>
    </template>

    <div class="editor-container">
      <el-form ref="formRef" :model="form" class="editor-form" @submit.prevent="handleSubmit">
        <el-form-item>
          <el-input v-model="form.title" placeholder="请输入标题（可选）" size="large" :maxlength="50" show-word-limit />
        </el-form-item>

        <el-form-item>
          <el-input v-model="form.content" type="textarea" placeholder="分享你的想法..." :rows="8" :maxlength="1000"
            show-word-limit resize="none" />
        </el-form-item>

        <!-- 图片上传区域 -->
        <el-form-item>
          <div class="upload-section">
            <div class="upload-title">添加图片</div>
            <div class="images-preview">
              <div v-for="(image, index) in form.images" :key="index" class="image-item">
                <el-image :src="image" fit="cover" class="preview-image">
                  <template #error>
                    <div class="image-error">
                      <el-icon>
                        <Picture />
                      </el-icon>
                    </div>
                  </template>
                </el-image>
                <div class="image-actions">
                  <el-button type="danger" :icon="Delete" circle size="small" @click="removeImage(index)" />
                </div>
              </div>

              <div v-if="form.images.length < 9" class="upload-item" @click="handleImageUpload">
                <el-icon :size="24" class="upload-icon">
                  <Plus />
                </el-icon>
                <span class="upload-text">添加图片</span>
                <input ref="fileInput" type="file" accept="image/*" multiple @change="onFileChange"
                  style="display: none" />
              </div>
            </div>
            <div class="upload-tips">
              最多可上传 9 张图片，支持 JPG、PNG 格式
            </div>
          </div>
        </el-form-item>

        <!-- 草稿保存提示 -->
        <div v-if="hasDraft" class="draft-notice">
          <el-alert title="检测到未保存的草稿" type="info" show-icon :closable="false">
            <template #action>
              <el-button size="small" type="primary" @click="loadDraft">
                恢复草稿
              </el-button>
              <el-button size="small" @click="clearDraft">
                忽略
              </el-button>
            </template>
          </el-alert>
        </div>
      </el-form>

      <!-- 底部操作栏 -->
      <div class="editor-footer">
        <div class="footer-actions">
          <el-button :icon="Picture" circle @click="handleImageUpload" :disabled="form.images.length >= 9" />
          <el-button :icon="Collection" circle @click="saveDraft" />
        </div>
        <div class="footer-info">
          <span class="char-count">{{ form.content.length }}/1000</span>
        </div>
      </div>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import { Plus, Delete, Picture, Collection } from '@element-plus/icons-vue'
import { usePostsStore } from '../../stores/posts'
import { useAuthStore } from '../../stores/auth'
import { draftStorage } from '../../utils/storage'
import MobileLayout from '../../components/Layout/MobileLayout.vue'
import type { CreatePostForm } from '../../types'

const route = useRoute()
const router = useRouter()
const postsStore = usePostsStore()
const authStore = useAuthStore()

// 响应式数据
const formRef = ref<FormInstance>()
const fileInput = ref<HTMLInputElement>()
const submitting = ref(false)
const autoSaveTimer = ref<number>()

const isEdit = computed(() => !!route.params.id)

const form = reactive<CreatePostForm>({
  title: '',
  content: '',
  images: []
})

const hasDraft = computed(() => {
  const draft = draftStorage.load()
  return draft && draft.content.trim().length > 0
})

// 方法
const handleBack = async () => {
  if (form.content.trim() || form.images.length > 0) {
    try {
      await ElMessageBox.confirm(
        '内容尚未发布，是否保存为草稿？',
        '提示',
        {
          confirmButtonText: '保存草稿',
          cancelButtonText: '不保存',
          type: 'warning'
        }
      )
      saveDraft()
      router.back()
    } catch {
      draftStorage.clear()
      router.back()
    }
  } else {
    router.back()
  }
}

const handleSubmit = async () => {
  if (!form.content.trim()) {
    ElMessage.warning('请输入内容')
    return
  }

  if (!authStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      // 编辑逻辑
      await postsStore.updatePost(route.params.id as string, form)
      ElMessage.success('更新成功')
    } else {
      // 创建逻辑
      await postsStore.createPost(form)
      ElMessage.success('发布成功')
      // 发布成功后清除草稿
      draftStorage.clear()
    }

    router.push('/')
  } catch (error) {
    ElMessage.error(isEdit.value ? '更新失败' : '发布失败')
  } finally {
    submitting.value = false
  }
}

const handleImageUpload = () => {
  fileInput.value?.click()
}

const onFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files

  if (!files) return

  const remainingSlots = 9 - form.images.length
  const filesToAdd = Array.from(files).slice(0, remainingSlots)

  filesToAdd.forEach(file => {
    if (!file.type.startsWith('image/')) {
      ElMessage.warning('请上传图片文件')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      ElMessage.warning('图片大小不能超过 5MB')
      return
    }

    // 模拟上传，实际项目中这里应该调用上传接口
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (result) {
        form.images.push(result)
        // 自动保存草稿
        saveDraft()
      }
    }
    reader.readAsDataURL(file)
  })

  // 清空 input，允许重复选择相同文件
  target.value = ''
}

const removeImage = (index: number) => {
  form.images.splice(index, 1)
  // 自动保存草稿
  saveDraft()
}

const saveDraft = () => {
  if (form.content.trim() || form.images.length > 0) {
    draftStorage.save(form.content, form.images)
    ElMessage.success('草稿已保存')
  }
}

const loadDraft = () => {
  const draft = draftStorage.load()
  if (draft) {
    form.content = draft.content
    form.images = draft.images || []
    ElMessage.success('草稿已恢复')
  }
}

const clearDraft = () => {
  draftStorage.clear()
  ElMessage.info('草稿已清除')
}

const startAutoSave = () => {
  // 每30秒自动保存草稿
  autoSaveTimer.value = window.setInterval(() => {
    if (form.content.trim() || form.images.length > 0) {
      draftStorage.save(form.content, form.images)
      console.log('自动保存草稿')
    }
  }, 30000)
}

const stopAutoSave = () => {
  if (autoSaveTimer.value) {
    clearInterval(autoSaveTimer.value)
  }
}

// 如果是编辑模式，加载文章数据
const loadPostData = async () => {
  if (isEdit.value) {
    try {
      const post = await postsStore.fetchPost(route.params.id as string)
      if (post) {
        form.title = post.title
        form.content = post.content
        form.images = post.images || []
      }
    } catch (error) {
      ElMessage.error('加载文章失败')
      router.back()
    }
  }
}

// 生命周期
onMounted(() => {
  loadPostData()
  startAutoSave()
})

onUnmounted(() => {
  stopAutoSave()
})
</script>

<style scoped lang="scss">
.editor-container {
  padding: 16px;
  min-height: calc(100vh - 50px);
  display: flex;
  flex-direction: column;
}

.editor-form {
  flex: 1;

  :deep(.el-textarea__inner) {
    border: none;
    font-size: 16px;
    line-height: 1.6;

    &:focus {
      box-shadow: none;
    }
  }
}

.upload-section {
  .upload-title {
    font-size: 14px;
    color: #606266;
    margin-bottom: 12px;
    font-weight: 500;
  }

  .images-preview {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-bottom: 8px;

    .image-item {
      position: relative;
      aspect-ratio: 1;
      border-radius: 8px;
      overflow: hidden;

      .preview-image {
        width: 100%;
        height: 100%;
      }

      .image-actions {
        position: absolute;
        top: 4px;
        right: 4px;

        .el-button {
          background: rgba(0, 0, 0, 0.5);
          color: white;
          border: none;

          &:hover {
            background: rgba(0, 0, 0, 0.7);
          }
        }
      }

      .image-error {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f5f7fa;
        color: #c0c4cc;
      }
    }

    .upload-item {
      aspect-ratio: 1;
      border: 2px dashed #dcdfe6;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        border-color: #409eff;
        color: #409eff;
      }

      .upload-icon {
        margin-bottom: 4px;
        color: #c0c4cc;
      }

      .upload-text {
        font-size: 12px;
        color: #909399;
      }
    }
  }

  .upload-tips {
    font-size: 12px;
    color: #909399;
  }
}

.draft-notice {
  margin-bottom: 16px;
}

.editor-footer {
  position: sticky;
  bottom: 0;
  background: white;
  padding: 16px 0;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .footer-actions {
    display: flex;
    gap: 8px;
  }

  .footer-info {
    .char-count {
      font-size: 14px;
      color: #909399;
    }
  }
}

// 移动端优化
@media (max-width: 768px) {
  .editor-container {
    padding: 12px;
  }

  .images-preview {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}
</style>