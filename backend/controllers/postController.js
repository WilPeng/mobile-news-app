const Post = require('../models/post');
const User = require('../models/user');
const Comment = require('../models/comment');
const Like = require('../models/like');

exports.createPost = async (req, res) => {
  const { title, content } = req.body;
  try {
    const post = await Post.create({ title, content, userId: req.user.id });
    res.json({ success: true, message: '发布成功', data: { postId: post.id, createdAt: post.createdAt } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePost = async (req, res) => {
  const { postId } = req.params;
  const { title, content } = req.body;
  try {
    const post = await Post.findByPk(postId);
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });
    if (post.userId !== req.user.id) return res.status(403).json({ success: false, message: '无权限' });

    post.title = title;
    post.content = content;
    await post.save();
    res.json({ success: true, message: '更新成功' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPostDetail = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await Post.findByPk(postId, { include: [{ model: User, as: 'author', attributes: ['username'] }] });
    if (!post) return res.status(404).json({ success: false, message: '帖子不存在' });

    const likeCount = await Like.count({ where: { postId } });
    const commentCount = await Comment.count({ where: { postId } });

    res.json({
      success: true,
      data: {
        postId: post.id,
        author: post.author.username,
        createdAt: post.createdAt,
        title: post.title,
        content: post.content,
        likeCount,
        commentCount
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPostList = async (req, res) => {
  let { page = 1, limit = 10, sort = 'desc' } = req.query;
  page = parseInt(page); limit = parseInt(limit);

  try {
    const { count, rows } = await Post.findAndCountAll({
      order: [['createdAt', sort]],
      limit,
      offset: (page - 1) * limit,
      include: [{ model: User, as: 'author', attributes: ['username'] }]
    });

    const result = await Promise.all(rows.map(async post => {
      const likeCount = await Like.count({ where: { postId: post.id } });
      const commentCount = await Comment.count({ where: { postId: post.id } });
      return {
        postId: post.id,
        author: post.author.username,
        title: post.title,
        createdAt: post.createdAt,
        content: post.content,
        likeCount,
        commentCount
      };
    }));

    res.json({ success: true, data: result, pagination: { page, limit, total: count } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
