const Draft = require('../models/draft');

exports.saveDraft = async (req, res) => {
  const { title, content, postId } = req.body;
  try {
    const draft = await Draft.create({
      title,
      content,
      postId: postId || null,
      userId: req.user.id
    });
    res.json({ success: true, draftId: draft.id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDraft = async (req, res) => {
  const { draftId } = req.params;
  try {
    const draft = await Draft.findByPk(draftId);
    if (!draft) return res.status(404).json({ success: false, message: '草稿不存在' });
    res.json({ success: true, data: draft });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
