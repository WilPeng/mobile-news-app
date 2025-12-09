const Like = require('../models/like');

exports.toggleLike = async (req, res) => {
  const { postId } = req.params;
  const { action } = req.body;
  try {
    if (action === 'like') {
      await Like.findOrCreate({ where: { postId, userId: req.user.id } });
    } else {
      await Like.destroy({ where: { postId, userId: req.user.id } });
    }
    const likeCount = await Like.count({ where: { postId } });
    res.json({ success: true, likeCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
