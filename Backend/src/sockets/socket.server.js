const { Server } = require("socket.io");
const cookie = require('cookie');
const jwt = require('jsonwebtoken')
const userModel = require('../models/user.model');
const aiService = require('../services/ai.service');
const messageModel = require('../models/message.model')
const { createMemory, queryMemory } = require('../services/vector.service');
const { Types } = require("mongoose");

const initSocketServer = (httpServer) => {

    const io = new Server(httpServer, {
        cors: {
            origin: "http://localhost:5173",
            allowedHeaders: [ "Content-Type", "Authorization" ],
            credentials: true
        }
    })

    io.use(async (socket, next) => {

        const cookies = cookie.parse(socket.handshake.headers.cookie || "");

        if (!cookies.token) {
            next(new Error("Authentication error: No token provided"));
        }

        try {

            const decoded = jwt.verify(cookies.token, process.env.JWT_SECRET)

            const user = await userModel.findById(decoded.id)

            socket.user = user

        }
        catch (err) {
            next(new Error("Authentication failed, Invalid token"))
        }

        next()

    })

    io.on("connection", (socket) => {

        try {
            socket.on("ai-message", async (messagePayload) => {

                // console.log("This is messagePayload: ", messagePayload);
                // console.log("This is messagePayload: ", messagePayload.content);

                // const message = await messageModel.create({
                //     chat: messagePayload.chat,
                //     user: socket.user._id,
                //     content: messagePayload.content,
                //     role: "user"
                // })

                // const vectors = await aiService.generateVector(messagePayload.content)

                const [message, vectors] = await Promise.all([
                    messageModel.create({
                    chat: messagePayload.chat,
                    user: socket.user._id,
                    content: messagePayload.content,
                    role: "user"
                    }),
    
                    aiService.generateVector(messagePayload.content)
                ])

                await createMemory({
                    vectors,
                    messageId: message._id,
                    metadata: {
                        chat: messagePayload.chat,
                        user: socket.user._id,
                        text: messagePayload.content
                    }
                })

                const [ memory, chatHistory ] = await Promise.all ([

                    queryMemory({
                        queryVector: vectors,
                        limit: 3,
                        metadata: {
                            user: socket.user._id
                        }
                        // filter: {
                        //     user: { $eq: socket.user._id.toString() }
                        // }
                    }),

                    messageModel.find({
                        chat: messagePayload.chat
                    }).sort({ createdAt: -1 }).limit(20).lean().then(messages => messages.reverse())

                ])


                // console.log("############################ ", chatHistory);

                // Short term memory
                const stm = chatHistory.map((item) => {
                    return {
                        role: item.role,
                        parts: [{ text: item.content }]
                    }
                })

                // Long term memory
                const ltm = [
                    {
                        role: "user",
                        parts: [{
                            text: `
                                
                            these are some previous messages from the chat, use them to generate a response
    
                            ${memory.map(item => item.metadata.text).join("\n")}
    
                            ` }]
                    }
                ]

                // console.log("LTM: ", ltm[ 0 ])
                // console.log("STM: ", stm)

                const response = await aiService.generateResponse([...ltm, ...stm])

                socket.emit('ai-response', {
                    content: response,
                    chat: messagePayload.chat
                })

                console.log("Ai response: ", response);

                const [ responseMessage, responseVectors ] = await Promise.all([

                    messageModel.create({
                        chat: messagePayload.chat,
                        user: socket.user._id,
                        content: response,
                        role: "model"
                    }),

                    aiService.generateVector(response)

                ])

                await createMemory({
                    vectors: responseVectors,
                    messageId: responseMessage._id,
                    metadata: {
                        chat: messagePayload.chat,
                        user: socket.user._id,
                        text: response
                    }
                })

            })
        }
        catch (err) {
            console.error("Socket Error: ", err)

            socket.emit('ai-response', {
                content: "Something went wrong. Please try again.",
                chat: messagePayload.chat
            })
        }

    })

}

module.exports = initSocketServer;