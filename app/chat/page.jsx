"use client";

import { useState } from "react";
import axios from "axios";
import Image from "next/image";
import { motion } from "framer-motion";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setLoading(true);
    setInput("");

    try {
      const res = await axios.post("/api/chat", newMessages, {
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

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 text-white flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-gray-700 p-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          ⚡ YashNote Mini-RAG
        </h1>
        <span className="text-sm text-gray-400">Powered by OpenAI SDK</span>
      </header>

      {/* Chat area */}
      <main className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages
          .filter((msg) => msg.role !== "system")
          .map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="w-10 h-10 mr-3">
                  <Image
                    src="https://res.cloudinary.com/dah7l8utl/image/upload/v1750844086/TaskNexus_MERN-Project/oo5qxmxyw0c4aspjakzs.jpg"
                    alt="Assistant Avatar"
                    width={40}
                    height={40}
                    className="rounded-full object-cover shadow-lg"
                  />
                </div>
              )}

              <div
                className={`max-w-[70%] p-4 rounded-2xl shadow-lg ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                    : "bg-gray-850 border border-gray-700 text-gray-200"
                }`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
            </motion.div>
          ))}

        {loading && (
          <div className="flex justify-start items-center space-x-3">
            <Image
              src="https://res.cloudinary.com/dah7l8utl/image/upload/v1750844086/TaskNexus_MERN-Project/oo5qxmxyw0c4aspjakzs.jpg"
              alt="Assistant Avatar"
              width={40}
              height={40}
              className="rounded-full shadow-lg"
            />
            <div className="bg-gray-850 border border-gray-700 px-4 py-2 rounded-2xl text-gray-400 animate-pulse">
              Thinking...
            </div>
          </div>
        )}
      </main>

      {/* Input */}
      <footer className="border-t border-gray-700 p-6">
        <div className="flex space-x-3 mx-8">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask YashNote..."
            className="flex-1 bg-gray-850 border border-gray-700 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 transition"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-2xl font-semibold disabled:opacity-50 transition"
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  );
}
