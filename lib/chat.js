import "dotenv/config";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function chat(messages) {
  const userQuery = messages[messages.length - 1].content;
  console.log("User Query:", userQuery);

  // OpenAI Embeddings
  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-large",
  });

  // ✅ Connect to Qdrant Cloud
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: process.env.QDRANT_URL, // Qdrant Cloud URL
      apiKey: process.env.QDRANT_API_KEY, // Qdrant Cloud API Key
      collectionName: "rag_basic_project",
    }
  );

  // Retriever to fetch top-k relevant chunks
  const vectorSearcher = vectorStore.asRetriever({
    k: 3,
  });

  const relevantChunk = await vectorSearcher.invoke(userQuery);

  // System prompt for GPT
  const SYSTEM_PROMPT = `
    You are an AI assistant who helps resolve user queries based on
    the context available to you from a PDF file with the content and page number.

    Only answer based on the available context from file.

    Context:
    ${JSON.stringify(relevantChunk)}
  `;

  // GPT-4.1 response
  const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
  });

  // console.log(`> ${response.choices[0].message.content}`);
  return response.choices[0].message.content;
}
