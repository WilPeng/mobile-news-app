const Comment = require('../models/comment');
const User = require('../models/user');

exports.getComments = async (req, res) => {
  let { page = 1, limit = 10 } = req.query;
  page = parseInt(page); limit = parseInt(limit);
  const { postId } = req.params;

  try {
    const comments = await Comment.findAll({
      where: { postId, parentCommentId: null },
      order: [['createdAt', 'ASC']],
      limit,
      offset: (page - 1) * limit,
      include: [{ model: User, as: 'author', attributes: ['username'] }]
    });

    const result = await Promise.all(comments.map(async c => {
      const replies = await Comment.findAll({
        where: { parentCommentId: c.id },
        include: [{ model: User, as: 'author', attributes: ['username'] }]
      });
      return {
        commentId: c.id,
        postId: c.postId,
        parentCommentId: c.parentCommentId,
        author: c.author.username,
        content: c.content,
        createdAt: c.createdAt,
        replies: replies.map(r => ({
          commentId: r.id,
          postId: r.postId,
          parentCommentId: r.parentCommentId,
          author: r.author.username,
          content: r.content,
          createdAt: r.createdAt
        }))
      };
    }));

    res.json({ success: true, data: result, pagination: { page, limit, total: result.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addComment = async (req, res) => {
  const { postId } = req.params;
  const { content, parentCommentId } = req.body;
  try {
    const comment = await Comment.create({
      content,
      postId,
      parentCommentId: parentCommentId || null,
      userId: req.user.id
    });
    res.json({ success: true, commentId: comment.id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
