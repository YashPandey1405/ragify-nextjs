import "dotenv/config";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";

export async function init() {
  // ESM-safe __dirname
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  // PDF path in the same folder
  const pdfFilePath = path.join(__dirname, "nodejs.pdf");

  // Check if PDF exists
  if (!fs.existsSync(pdfFilePath)) {
    throw new Error(`PDF not found at path: ${pdfFilePath}`);
  }
  console.log("✅ PDF found at:", pdfFilePath);

  console.log("1");
  const loader = new PDFLoader(pdfFilePath);

  // Load PDF pages
  console.log("2");
  console.log("PDF exists?", fs.existsSync(pdfFilePath));
  const docs = await loader.load();

  // OpenAI embeddings
  console.log("3");
  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-large",
  });

  // ✅ Use Qdrant Cloud with URL + API Key
  console.log("4");
  const vectorStore = await QdrantVectorStore.fromDocuments(docs, embeddings, {
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
    collectionName: "rag_basic_project",
  });

  console.log("Indexing of documents done...");

  // 🔍 Just to test connection (list collections)
  console.log("5");
  const client = new QdrantClient({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
  });

  console.log("6");
  const result = await client.getCollections();
  console.log("List of collections:", result.collections);
}
