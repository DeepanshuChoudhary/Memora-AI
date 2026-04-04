const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const chatController = require('../controllers/chat.controller')

const router = express.Router();

// POST /api/chat/
router.post('/', authMiddleware.authUser, chatController.createChat)

// GET /api/chat/
router.get('/', authMiddleware.authUser, chatController.getChat)


module.exports = router;