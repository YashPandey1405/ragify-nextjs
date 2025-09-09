import { NextResponse } from "next/server";
import "dotenv/config";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import { Document } from "langchain/document"; // 👈 Needed for text uploads

export async function POST(req) {
  try {
    const body = await req.json(); // frontend will send JSON
    const { text } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    // 1. Wrap raw text into LangChain Document
    console.log("1: Creating docs from text...");
    const docs = [
      new Document({
        pageContent: text,
        metadata: { source: "user-input" },
      }),
    ];

    // 2. Generate embeddings
    console.log("2: Generating embeddings...");
    const embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-large",
    });

    // 3. Push docs directly to Qdrant Cloud
    console.log("3: Uploading to Qdrant...");
    const vectorStore = await QdrantVectorStore.fromDocuments(
      docs,
      embeddings,
      {
        url: process.env.QDRANT_URL,
        apiKey: process.env.QDRANT_API_KEY,
        collectionName: "rag_basic_project", // 👈 use a separate collection
      }
    );

    console.log("✅ Indexing of text done...");

    // 🔍 Test connection
    const client = new QdrantClient({
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
    });
    const result = await client.getCollections();
    console.log("List of collections:", result.collections);

    return NextResponse.json({
      success: true,
      message: "✅ Text processed and indexed into Qdrant",
    });
  } catch (error) {
    console.error("Text upload + embedding error:", error);
    return NextResponse.json(
      { error: "Failed to process text", details: error.message },
      { status: 500 }
    );
  }
}
