const chatModel = require('../models/chat.model');
const messageModel = require('../models/message.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const createChat = async (req, res) => {

    const { title } = req.body;
    const user = req.user;

    const chat = await chatModel.create({
        user: user._id,
        title
    })

    res.status(201).json({
        message: "Chat created successfully",
        chat: {
            _id: chat._id,
            title: chat.title,
            lastActivity: chat.lastActivity,
            user: chat.user
        }
    })

}

const getChat = async (req, res) => {

    const user = req.user;

    const chats = await chatModel.find({ user: user._id })

    res.status(200).json({
        message: "Chat retrieved successfully",
        chats: chats.map(chat => ({
            _id: chat._id,
            title: chat.title,
            lastActivity: chat.lastActivity,
            user: chat.user
        }))
    });

}

const getMessages = async (req, res) => {

    const chatId = req.params.id;
    const user = req.user;

    // Check if this chat exists AND belongs to this user
    const chat = await chatModel.findOne({ _id: chatId, user: user._id });

    if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
    }

    const messages = await messageModel.find({ 
        chat: chatId 
    }).sort({ createdAt: 1 });

    res.status(200).json({
        message: "Messages retrieved successfully",
        messages: messages
    });

}

module.exports = {
    createChat,
    getChat,
    getMessages
}