const express = require('express');
const router = express.Router();
const draftController = require('../controllers/draftController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, draftController.saveDraft);
router.get('/:draftId', authMiddleware, draftController.getDraft);

module.exports = router;
