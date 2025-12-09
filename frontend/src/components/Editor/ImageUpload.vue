<template>
  <div class="image-upload">
    <div class="upload-header">
      <span class="upload-title">{{ title }}</span>
      <span class="upload-count">{{ images.length }}/{{ maxCount }}</span>
    </div>

    <div class="images-grid">
      <!-- 已上传图片预览 -->
      <div v-for="(image, index) in images" :key="index" class="image-item">
        <el-image :src="image" fit="cover" class="preview-image" :preview-src-list="previewImages"
          :initial-index="index">
          <template #error>
            <div class="image-error">
              <el-icon>
                <Picture />
              </el-icon>
              <span>加载失败</span>
            </div>
          </template>
        </el-image>

        <div class="image-actions">
          <el-button type="danger" :icon="Delete" circle size="small" @click="removeImage(index)" />
        </div>

        <!-- 加载遮罩 -->
        <div v-if="uploadingIndex === index" class="uploading-mask">
          <el-icon class="loading-icon">
            <Loading />
          </el-icon>
          <span>上传中...</span>
        </div>
      </div>

      <!-- 上传按钮 -->
      <div v-if="images.length < maxCount" class="upload-button" @click="triggerFileInput" @dragenter="onDragEnter"
        @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">
        <el-icon :size="32" class="upload-icon">
          <Plus />
        </el-icon>
        <span class="upload-text">点击或拖拽上传</span>
        <input ref="fileInput" type="file" accept="image/*" multiple @change="onFileChange" style="display: none" />
      </div>
    </div>

    <!-- 上传提示 -->
    <div class="upload-tips">
      <span>支持 JPG、PNG 格式，单张图片不超过 5MB</span>
    </div>

    <!-- 拖拽上传遮罩 -->
    <div v-if="isDragging" class="drag-overlay" @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave"
      @drop="onDrop">
      <div class="drag-content">
        <el-icon :size="48" class="drag-icon">
          <Upload />
        </el-icon>
        <span class="drag-text">释放图片到此处上传</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Delete, Picture, Loading, Upload } from '@element-plus/icons-vue'

interface Props {
  modelValue: string[]
  title?: string
  maxCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: '图片上传',
  maxCount: 9
})

const emit = defineEmits<{
  'update:modelValue': [images: string[]]
  change: [images: string[]]
}>()

const fileInput = ref<HTMLInputElement>()
const uploadingIndex = ref<number>(-1)
const isDragging = ref(false)

const images = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
    emit('change', value)
  }
})

const previewImages = computed(() => {
  return images.value.filter(img => img.startsWith('http') || img.startsWith('data:'))
})

// 触发文件选择
const triggerFileInput = () => {
  fileInput.value?.click()
}

// 文件选择变化
const onFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files) {
    handleFiles(Array.from(files))
    target.value = '' // 清空 input
  }
}

// 处理文件
const handleFiles = async (files: File[]) => {
  const remainingSlots = props.maxCount - images.value.length
  const filesToUpload: File[] = files.slice(0, remainingSlots).filter((file): file is File => file instanceof File)

  for (let i = 0; i < filesToUpload.length; i++) {
    const file = filesToUpload[i]
    await uploadFile(file, images.value.length + i)
  }
}

// 模拟文件上传
const uploadFile = (file: File, index: number): Promise<void> => {
  return new Promise((resolve) => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      ElMessage.warning(`文件 "${file.name}" 不是图片格式`)
      resolve()
      return
    }

    // 验证文件大小
    if (file.size > 5 * 1024 * 1024) {
      ElMessage.warning(`图片 "${file.name}" 大小不能超过 5MB`)
      resolve()
      return
    }

    uploadingIndex.value = index

    // 模拟上传过程
    setTimeout(() => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        if (result) {
          images.value.push(result)
          uploadingIndex.value = -1
          ElMessage.success(`图片 "${file.name}" 上传成功`)
        }
        resolve()
      }
      reader.onerror = () => {
        uploadingIndex.value = -1
        ElMessage.error(`图片 "${file.name}" 上传失败`)
        resolve()
      }
      reader.readAsDataURL(file)
    }, 1000 + Math.random() * 2000) // 模拟网络延迟
  })
}

// 删除图片
const removeImage = (index: number) => {
  images.value.splice(index, 1)
}

// 拖拽上传相关
const onDragEnter = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = true
}

const onDragOver = (e: DragEvent) => {
  e.preventDefault()
}

const onDragLeave = (e: DragEvent) => {
  e.preventDefault()
  // 只有当拖拽离开上传区域时才隐藏遮罩
  if ((e.relatedTarget as Element)?.closest?.('.image-upload') === null) {
    isDragging.value = false
  }
}

const onDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false

  const files = Array.from(e.dataTransfer?.files || [])
  if (files.length > 0) {
    handleFiles(files)
  }
}
</script>

<style scoped lang="scss">
.image-upload {
  position: relative;
}

.upload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;

  .upload-title {
    font-size: 14px;
    color: #606266;
    font-weight: 500;
  }

  .upload-count {
    font-size: 12px;
    color: #909399;
  }
}

.images-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}

.image-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--border-color);

  .preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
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
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f5f7fa;
    color: #c0c4cc;

    .el-icon {
      font-size: 24px;
      margin-bottom: 4px;
    }

    span {
      font-size: 12px;
    }
  }

  .uploading-mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: white;

    .loading-icon {
      animation: rotate 1s linear infinite;
      margin-bottom: 4px;
    }

    span {
      font-size: 12px;
    }
  }
}

.upload-button {
  aspect-ratio: 1;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  background: #fafafa;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .upload-icon {
    margin-bottom: 8px;
    color: #c0c4cc;
  }

  .upload-text {
    font-size: 12px;
    color: #909399;
    text-align: center;
    padding: 0 8px;
  }
}

.upload-tips {
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.drag-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;

  .drag-content {
    background: white;
    padding: 40px;
    border-radius: 12px;
    text-align: center;

    .drag-icon {
      color: var(--primary-color);
      margin-bottom: 16px;
    }

    .drag-text {
      display: block;
      font-size: 16px;
      color: var(--text-color);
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
  .images-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>