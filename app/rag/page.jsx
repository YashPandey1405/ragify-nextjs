"use client";

import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Upload, Send, Loader2 } from "lucide-react"; // 👈 Added Loader2 icon

export default function VectorChat() {
  const [file, setFile] = useState(null);
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [website, setWebsite] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [embedded, setEmbedded] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const uploaded = e.target.files[0];
    if (!uploaded) return;

    setFile(uploaded);
    setUploading(true); // 👈 start overlay

    const formData = new FormData();
    formData.append("pdf", uploaded);

    try {
      const res = await fetch("/api/pdf-upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        setEmbedded(true);
        console.log("✅ File uploaded:", data.filename);
      } else {
        console.error("❌ Upload failed:", data.message);
      }
    } catch (err) {
      console.error("❌ Error uploading file:", err);
    } finally {
      setUploading(false); // 👈 stop overlay
    }
  };

  const handleEmbedText = async () => {
    if (text.trim() || website.trim()) {
      setEmbedded(true);
      setUploading(true); // 👈 start overlay
      console.log("1");

      try {
        console.log("2");
        let res;
        if (mode === "link" && website.trim()) {
          console.log("3");
          console.log("Website:", website);
          res = await fetch("/api/weblink-upload", {
            method: "POST",
            body: JSON.stringify({ webLink: website.trim() }),
            headers: {
              "Content-Type": "application/json",
            },
          });
        } else {
          console.log("4");
          res = await fetch("/api/text-upload", {
            method: "POST",
            body: JSON.stringify({ text: text.trim() }),
            headers: {
              "Content-Type": "application/json",
            },
          });
        }

        console.log("5");
        const data = await res.json();

        console.log("6");
        if (data.success) {
          setEmbedded(true);
        } else {
          console.error("❌ Upload failed:", data.details);
        }
      } catch (err) {
        console.error("❌ Error uploading Text:", err);
      } finally {
        setUploading(false); // 👈 stop overlay
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setLoading(true);
    setInput("");

    try {
      const res = await axios.post("/api/response", newMessages, {
        headers: { "Content-Type": "application/json" },
      });

      const updatedMessages = [
        ...newMessages,
        { role: "assistant", content: res.data.output },
      ];

      setMessages(updatedMessages);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 text-gray-100 flex flex-col font-sans">
      {/* Overlay when uploading */}
      {uploading && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <Loader2 className="h-10 w-10 text-indigo-400 animate-spin mb-4" />
          <p className="text-gray-200 font-medium">
            Uploading & embedding PDF...
          </p>
        </div>
      )}

      {/* Header */}
      <header className="p-6 border-b border-gray-800 bg-gray-900 shadow-lg">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
          📑 Vector PDF QA
        </h1>
        <p className="text-sm text-gray-400">
          Upload a PDF or paste text → Embed → Ask questions
        </p>
      </header>

      {/* Main content (blurred automatically when overlay active) */}
      <main
        className={`flex-1 p-6 space-y-6 overflow-y-auto ${
          uploading ? "blur-sm" : ""
        }`}
      >
        {!embedded ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl mx-auto bg-gray-900 p-8 rounded-2xl shadow-xl border border-gray-800"
          >
            <h2 className="text-lg font-semibold text-gray-200 mb-4">
              Start by providing content
            </h2>

            {/* File Upload */}
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-400 rounded-xl p-8 bg-gray-800 hover:bg-gray-700 transition cursor-pointer mb-6"
            >
              <Upload className="h-10 w-10 text-indigo-400 mb-2" />
              <p className="text-gray-300">
                {file ? file.name : "Click to upload PDF"}
              </p>
              <input
                id="file-upload"
                type="file"
                accept="application/pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <p className="text-center text-gray-500 mb-4">OR</p>

            <div className="w-full max-w-xl mx-auto">
              {/* Toggle Buttons */}
              <div className="flex justify-center mb-4 space-x-2">
                <button
                  onClick={() => setMode("link")}
                  className={`px-4 py-2 rounded-xl font-medium transition ${
                    mode === "link"
                      ? "bg-indigo-600 text-white shadow"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  Web Link
                </button>
                <button
                  onClick={() => setMode("text")}
                  className={`px-4 py-2 rounded-xl font-medium transition ${
                    mode === "text"
                      ? "bg-indigo-600 text-white shadow"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  Text
                </button>
              </div>

              {/* Conditional Rendering */}
              {mode === "link" ? (
                // For Web Link Input.....
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Paste your Web Link here..."
                  className="w-full border border-gray-700 bg-gray-800 text-gray-200 rounded-xl p-2 h-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-1"
                  disabled={true}
                />
              ) : (
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your text here..."
                  className="w-full border border-gray-700 bg-gray-800 text-gray-200 rounded-xl p-4 h-32 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              )}

              {/* Muted note at the end */}
              <div className="text-gray-400 text-sm italic mb-4">
                The WebLink Feature Is Currently Under Progress
              </div>
            </div>

            <button
              onClick={handleEmbedText}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition"
            >
              Embed Text
            </button>
          </motion.div>
        ) : (
          <div className="max-w-3xl mx-auto flex flex-col space-y-4">
            {/* Chat messages */}
            <div className="flex-1 space-y-4 p-4 bg-gray-900 rounded-2xl shadow-md border border-gray-800">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[70%] px-4 py-3 rounded-2xl shadow-md ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-800 text-gray-200 border border-gray-700"
                    }`}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-800 border border-gray-700 px-4 py-2 rounded-2xl text-gray-400 animate-pulse">
                    Thinking...
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="flex space-x-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question about your content..."
                className="flex-1 border border-gray-700 bg-gray-800 text-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={handleSend}
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600 text-white rounded-xl flex items-center space-x-2 disabled:opacity-50 transition"
              >
                <Send className="h-5 w-5" />
                <span>Send</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
