import { NextResponse } from "next/server";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantClient } from "@qdrant/js-client-rest";
import { scrapeWebsite } from "@/lib/chunk.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function POST(req) {
  try {
    const body = await req.json();
    const { webLink } = body;
    console.log("📥 Received webLink:", webLink);

    // Initial check for a valid link or a non-empty string.
    if (!webLink || typeof webLink !== "string" || webLink.trim() === "") {
      return NextResponse.json(
        { error: "❌ No valid link provided in the request body." },
        { status: 400 }
      );
    }

    let finalText;

    // 1️⃣ Scrape website if it's a valid URL.
    if (webLink.startsWith("http")) {
      console.log("🌐 Scraping website:", webLink);
      finalText = await scrapeWebsite(webLink);
      if (!finalText || finalText.trim() === "") {
        return NextResponse.json(
          {
            error:
              "❌ Scraping returned no content. The website might be empty, or the scraper failed.",
          },
          { status: 400 }
        );
      }
    } else {
      // If it's not a link, assume it's direct text input.
      finalText = webLink;
    }

    // 2️⃣ Chunk the text into smaller documents.
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 800,
      chunkOverlap: 100,
    });

    const docs = await splitter.createDocuments([finalText]);
    docs.forEach((doc) => {
      doc.metadata = { source: webLink };
    });

    console.log(`✂️ Created ${docs.length} chunks`);

    // 3️⃣ Initialize embeddings.
    const embeddings = new OpenAIEmbeddings({
      // Ensure the model is correct and consistent with your LangChain configuration.
      model: "text-embedding-3-large",
    });

    const testVec = await embeddings.embedQuery("hello world");
    console.log("📏 Embedding vector length:", testVec.length);

    // 4️⃣ Initialize and connect to the Qdrant client.
    // NOTE: In a production environment, it's better to reuse a single client instance
    // rather than creating a new one on every request.
    const client = new QdrantClient({
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
    });

    // Check if the collection exists before recreating it to avoid unnecessary deletion.
    const collectionName = "rag_basic_project";
    const collectionExists = await client
      .getCollection(collectionName)
      .then(() => true)
      .catch(() => false);

    if (!collectionExists) {
      console.log(`🗑️ Creating new collection "${collectionName}"...`);
      await client.recreateCollection(collectionName, {
        vectors: {
          size: testVec.length,
          distance: "Cosine",
        },
      });
    } else {
      console.log(
        `✅ Collection "${collectionName}" already exists. Skipping recreation.`
      );
    }

    // 5️⃣ Generate embeddings and upsert points to Qdrant.
    console.log("⬆️ Uploading chunks to Qdrant...");
    const points = [];
    for (let i = 0; i < docs.length; i++) {
      const vector = await embeddings.embedQuery(docs[i].pageContent);
      points.push({
        // Use a more robust ID. Hashing the content is a good approach for consistency.
        id: docs[i].pageContent.length + "_" + i,
        vector,
        payload: {
          text: docs[i].pageContent,
          source: docs[i].metadata.source,
          chunk_index: i,
        },
      });
    }

    await client.upsert(collectionName, {
      wait: true,
      points,
    });

    console.log("✅ Indexing complete");

    const result = await client.getCollections();
    console.log("📂 Collections:", result.collections);

    return NextResponse.json({
      success: true,
      message: `✅ Web content from ${webLink} processed and indexed into Qdrant`,
      indexed_chunks: docs.length,
    });
  } catch (error) {
    console.error("💥 webLink upload + embedding error:", error);
    return NextResponse.json(
      {
        error: "Failed to process webLink",
        details: error.message,
        stack: error.stack, // Include the stack trace for better debugging
      },
      { status: 500 }
    );
  }
}
