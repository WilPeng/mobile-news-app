// routes/post.js
const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middlewares/authMiddleware');

// ✅ 引入子路由（注意：文件名是 comment.js 不是 comments.js！）
const commentRouter = require('./comment');  // 单数！
const likeRouter = require('./like');        // 单数！

// 帖子相关路由
router.post('/', authMiddleware, postController.createPost);
router.put('/:postId', authMiddleware, postController.updatePost);
router.get('/:postId', postController.getPostDetail);
router.get('/', postController.getPostList);

// ✅ 关键：挂载子路由
router.use('/:postId/comments', commentRouter);  // /api/posts/:postId/comments
router.use('/:postId/like', likeRouter);         // /api/posts/:postId/like

module.exports = router;