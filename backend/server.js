require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

const { sequelize } = require('./config/db');

// 🔥 1. CORS 必须放在最前面（跨域 100% 生效）
app.use(cors({
  origin: 'http://localhost:3000',   // 前端运行端口
  credentials: true
}));

// 🔥 2. 解析 JSON（必须在路由前）
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🔥 3. 静态资源（上传图片）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 🔥 4. 路由
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/post');
const uploadRoutes = require('./routes/upload');

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/upload', uploadRoutes);

// 🔥 5. 默认测试接口
app.get('/', (req, res) => {
  res.send('Server is running...');
});

// 🔥 6. 启动服务器 + 数据库连接
const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    console.log('数据库连接成功');

    // 自动同步表结构（开发环境推荐开启）
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('数据库连接失败:', err);
  });
