const { GoogleGenAI } = require('@google/genai')

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
})

const generateResponse = async (content) => {

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: content,
        config: {
            temperature: "0.7",
            systemInstruction: "My name is DeepanshuAI"
        }
    })

    // console.log("ai.service.js file response only: ", response)
    // console.log("ai.service.js file response text: ", response.text)

    return response.text

}

const generateVector = async (content) => {

    const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: content,
        config: {
            outputDimensionality: 768
        }
    })

    // console.log("Embed response: ", JSON.stringify(response, null, 2));

    return response.embeddings[0].values

}

module.exports = {
    generateResponse,
    generateVector
}