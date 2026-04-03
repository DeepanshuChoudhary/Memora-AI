const { Pinecone } = require('@pinecone-database/pinecone');

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const gptTestingIndex = pc.Index('gpt-testing');

const createMemory = async ({ vectors, metadata, messageId }) => {

    if (!vectors || !Array.isArray(vectors) || vectors.length === 0) {
        throw new Error(`createMemory: vectors is invalid`);
    }

    await gptTestingIndex.upsert({
        records: [{
            id: messageId,
            values: vectors,
            metadata
        }]
    })

}

const queryMemory = async ({ queryVector, limit = 5, metadata }) => {
    const data = await gptTestingIndex.query({
        vector: queryVector,
        topK: limit,
        filter: metadata ? metadata : undefined,
        includeMetadata: true
    })
    return data.matches
}

module.exports = { createMemory, queryMemory }




// // Import the Pinecone library
// const { Pinecone } = require('@pinecone-database/pinecone');

// // Initialize a Pinecone client with your API key
// const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

// // Create a dense index with integrated embedding
// const gptTestingIndex = pc.Index('gpt-testing');

// const createMemory = async ({ vectors, metadata, messageId }) => {

//     await gptTestingIndex.upsert([{
//         id: messageId,
//         chunk_text: vectors,
//         ...metadata
//     }])
// }

// const queryMemory = async ({ queryVector, limit = 5, metadata }) => {

//     const data = await gptTestingIndex.query({
//         vector: queryVector,
//         topK: limit,
//         filter: metadata ? { metadata } : undefined
//     })

//     return data.matches

// }

// module.exports = {
//     createMemory,
//     queryMemory
// }