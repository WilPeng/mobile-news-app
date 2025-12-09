<template>
  <div class="text-editor">
    <el-input v-model="content" type="textarea" :placeholder="placeholder" :rows="rows" :maxlength="maxlength"
      show-word-limit resize="none" @input="handleInput" @focus="handleFocus" @blur="handleBlur" />

    <!-- 工具栏 -->
    <div v-if="showToolbar" class="editor-toolbar">
      <div class="toolbar-left">
        <el-button v-for="tool in textTools" :key="tool.name" :icon="tool.icon" link size="small" :title="tool.title"
          @click="handleToolClick(tool.name)" />
      </div>
      <div class="toolbar-right">
        <span class="char-count">{{ content.length }}/{{ maxlength }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  Edit,
  ItalicBold,
  UnderlineItem,
  Link,
  Smile
} from '@element-plus/icons-vue'

interface Props {
  modelValue: string
  placeholder?: string
  rows?: number
  maxlength?: number
  showToolbar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请输入内容...',
  rows: 6,
  maxlength: 1000,
  showToolbar: true
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: []
  blur: []
}>()

const content = ref(props.modelValue)

// 文本工具
const textTools = [
  { name: 'bold', icon: Edit, title: '加粗' },
  { name: 'italic', icon: ItalicBold, title: '斜体' },
  { name: 'underline', icon: UnderlineItem, title: '下划线' },
  { name: 'link', icon: Link, title: '插入链接' },
  { name: 'emoji', icon: Smile, title: '插入表情' }
]

// 监听外部值变化
watch(() => props.modelValue, (newValue) => {
  content.value = newValue
})

// 处理输入
const handleInput = (value: string) => {
  emit('update:modelValue', value)
}

const handleFocus = () => {
  emit('focus')
}

const handleBlur = () => {
  emit('blur')
}

// 处理工具点击
const handleToolClick = (toolName: string) => {
  const textarea = document.querySelector('.el-textarea__inner') as HTMLTextAreaElement
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = content.value.substring(start, end)

  let newContent = content.value
  let newSelectionStart = start
  let newSelectionEnd = end

  switch (toolName) {
    case 'bold':
      if (selectedText) {
        newContent = content.value.substring(0, start) + `**${selectedText}**` + content.value.substring(end)
        newSelectionStart = start + 2
        newSelectionEnd = end + 2
      } else {
        newContent = content.value.substring(0, start) + '**粗体文字**' + content.value.substring(end)
        newSelectionStart = start + 2
        newSelectionEnd = start + 6
      }
      break

    case 'italic':
      if (selectedText) {
        newContent = content.value.substring(0, start) + `*${selectedText}*` + content.value.substring(end)
        newSelectionStart = start + 1
        newSelectionEnd = end + 1
      } else {
        newContent = content.value.substring(0, start) + '*斜体文字*' + content.value.substring(end)
        newSelectionStart = start + 1
        newSelectionEnd = start + 5
      }
      break

    case 'underline':
      if (selectedText) {
        newContent = content.value.substring(0, start) + `<u>${selectedText}</u>` + content.value.substring(end)
        newSelectionStart = start + 3
        newSelectionEnd = end + 3
      } else {
        newContent = content.value.substring(0, start) + '<u>下划线文字</u>' + content.value.substring(end)
        newSelectionStart = start + 3
        newSelectionEnd = start + 7
      }
      break

    case 'link':
      if (selectedText) {
        newContent = content.value.substring(0, start) + `[${selectedText}](url)` + content.value.substring(end)
        newSelectionStart = start + selectedText.length + 3
        newSelectionEnd = newSelectionStart + 3
      } else {
        newContent = content.value.substring(0, start) + '[链接文字](url)' + content.value.substring(end)
        newSelectionStart = start + 7
        newSelectionEnd = start + 10
      }
      break

    case 'emoji':
      newContent = content.value.substring(0, start) + '😊' + content.value.substring(end)
      newSelectionStart = start + 2
      newSelectionEnd = newSelectionStart
      break
  }

  content.value = newContent
  emit('update:modelValue', newContent)

  // 恢复焦点和选择范围
  import { nextTick } from 'vue'
  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(newSelectionStart, newSelectionEnd)
  })
}
</script>

<style scoped lang="scss">
.text-editor {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;

  :deep(.el-textarea__inner) {
    border: none;
    font-size: 16px;
    line-height: 1.6;
    padding: 12px;

    &:focus {
      box-shadow: none;
    }
  }
}

.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid var(--border-color);
  background: #fafafa;

  .toolbar-left {
    display: flex;
    gap: 4px;

    .el-button {
      padding: 4px;
      color: #606266;

      &:hover {
        color: var(--primary-color);
        background: rgba(64, 158, 255, 0.1);
      }
    }
  }

  .toolbar-right {
    .char-count {
      font-size: 12px;
      color: #909399;
    }
  }
}
</style>