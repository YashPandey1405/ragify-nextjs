import { NextResponse } from "next/server";
import OpenAI from "openai";
import "dotenv/config";

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";

const openai = new OpenAI();

export async function POST(req) {
  try {
    const messages = await req.json(); // array of messages
    let finalResponse = await chat(messages);
    console.log("✅ Done...");

    return NextResponse.json({
      message: "Response received successfully!",
      output: finalResponse,
    });
  } catch (error) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch data", details: error.message },
      { status: 500 }
    );
  }
}
