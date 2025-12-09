import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

// Element Plus 全局引入 (如果不用按需导入)
// import ElementPlus from 'element-plus'
// import 'element-plus/dist/index.css'

// 图标引入
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 样式引入
import './styles/main.scss'

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
// app.use(ElementPlus) // 如果使用全局引入

app.mount('#app')