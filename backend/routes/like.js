// routes/like.js
const express = require('express');
const router = express.Router({ mergeParams: true }); // ✅ mergeParams: true
const likeController = require('../controllers/likeController');
const authMiddleware = require('../middlewares/authMiddleware');

// ✅ 注意：这里是 '/' 不是 '/:postId/like'
router.post('/', authMiddleware, likeController.toggleLike); // POST /api/posts/:postId/like

module.exports = router;