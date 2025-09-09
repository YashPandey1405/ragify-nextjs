import { NextResponse } from "next/server";
import "dotenv/config";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";

export async function POST(req) {
  try {
    const formData = await req.formData();
    console.log("📥 Receiving file...");
    const file = formData.get("pdf");

    if (!file) {
      return NextResponse.json(
        { error: "❌ No file uploaded" },
        { status: 400 }
      );
    }

    // 1. Convert uploaded file into Buffer
    console.log("📂 Converting file to buffer...");
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 2. Load PDF into LangChain docs
    console.log("📑 Loading PDF...");
    const loader = new PDFLoader(new Blob([buffer]), { splitPages: true });
    const docs = await loader.load();
    console.log(`✂️ PDF split into ${docs.length} docs`);

    // 3. Setup embeddings
    console.log("🧠 Generating embeddings...");
    const embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-large",
    });

    // 4. Ensure Qdrant collection exists with correct vector size
    const client = new QdrantClient({
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
    });

    const test = await embeddings.embedQuery("hello world");
    const vectorSize = test.length;
    console.log("📏 Detected embedding size:", vectorSize);

    console.log("🗑️ Recreating Qdrant collection...");
    await client.recreateCollection("rag_basic_project", {
      vectors: {
        size: vectorSize,
        distance: "Cosine",
      },
    });

    // 5. Upload documents
    console.log("⬆️ Uploading docs to Qdrant...");
    await QdrantVectorStore.fromDocuments(docs, embeddings, {
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
      collectionName: "rag_basic_project",
    });

    console.log("✅ Indexing complete");

    // 6. Verify collection
    const result = await client.getCollections();
    console.log("📂 Collections in Qdrant:", result.collections);

    return NextResponse.json({
      success: true,
      message: "✅ PDF processed and indexed into Qdrant",
    });
  } catch (error) {
    console.error("💥 PDF upload + embedding error:", error);
    return NextResponse.json(
      { error: "Failed to process PDF", details: error.message },
      { status: 500 }
    );
  }
}
