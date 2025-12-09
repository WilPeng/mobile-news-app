// routes/comment.js
const express = require('express');
const router = express.Router({ mergeParams: true }); // ✅ mergeParams: true
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middlewares/authMiddleware');

// ✅ 注意：这里是 '/' 不是 '/:postId/comments'
router.get('/', commentController.getComments);        // GET /api/posts/:postId/comments
router.post('/', authMiddleware, commentController.addComment); // POST /api/posts/:postId/comments

module.exports = router;