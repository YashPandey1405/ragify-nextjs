# Mini RAG (Next.js + Qdrant)

🚀 A minimal Retrieval-Augmented Generation (RAG) application built using **Next.js**, **OpenAI embeddings**, and **Qdrant Cloud**.  
It allows users to upload PDFs or paste text, then ask questions and get context-aware answers from an LLM.

---

## ✨ Features

- 📄 **PDF / Text Input** → Upload documents or paste text
- 🧩 **Chunking & Embeddings** → Text is split into chunks and embedded using OpenAI
- 🔍 **Vector Search** → Embeddings stored & queried in Qdrant Cloud
- 🤖 **RAG Pipeline** → Retrieved context passed to LLM for grounded answers
- 🌐 **(Planned)** Web link ingestion for Q&A over websites

---

## 🛠️ Tech Stack

- [Next.js](https://nextjs.org/) – Frontend + API routes
- [OpenAI](https://platform.openai.com/) – Embeddings + LLM
- [Qdrant Cloud](https://qdrant.tech/) – Vector database
- [pdf-parse](https://www.npmjs.com/package/pdf-parse) – PDF text extraction

---
