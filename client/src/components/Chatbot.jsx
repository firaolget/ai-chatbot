import React, { useEffect, useRef, useState } from "react";
import { api } from "../api";

function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await api.get("/chat");
        setMessages(res.data.messages || []);
      } catch (err) {
        // ignore on first load
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    setError("");
    const newUserMessage = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, newUserMessage]);
    const currentInput = input.trim();
    setInput("");
    setLoading(true);
    try {
      const res = await api.post("/chat", { message: currentInput });
      setMessages(res.data.messages || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send message");
      // remove optimistic message
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setError("");
    try {
      await api.post("/chat/clear");
      setMessages([]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear conversation");
    }
  };

  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-800 shadow-xl flex flex-col h-[480px]">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            YeSelam Chatbot
          </h2>
          <p className="text-[11px] text-slate-400">
            Grounded in your uploaded files, then your website.
          </p>
        </div>
        <button
          onClick={handleClear}
          className="text-[11px] px-3 py-1 rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
        >
          Clear chat
        </button>
      </div>

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto px-3 py-3 space-y-3 text-sm bg-slate-950/20"
      >
        {messages.length === 0 && (
          <div className="text-xs text-slate-400 text-center mt-8">
            Ask about any uploaded document or your saved site content. If
            YeSelam doesn&apos;t find it, it will say so.
          </div>
        )}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${
              m.role === "assistant" ? "justify-start" : "justify-end"
            }`}
          >
            <div
              className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                m.role === "assistant"
                  ? "bg-slate-800 text-slate-100 rounded-tl-sm"
                  : "bg-ye-teal/90 text-slate-900 rounded-tr-sm"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="max-w-[70%] px-3 py-2 rounded-2xl rounded-tl-sm bg-slate-800 text-[11px] text-slate-300 flex items-center space-x-2">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-ye-teal animate-pulse" />
              <span>Thinking with your documents...</span>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="border-t border-slate-800 px-3 py-2 space-y-2"
      >
        {error && (
          <div className="text-[11px] text-red-400 bg-red-900/20 border border-red-700 rounded-md px-2 py-1">
            {error}
          </div>
        )}
        <div className="flex items-center space-x-2">
          <input
            type="text"
            className="flex-1 rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-ye-teal"
            placeholder="Ask something grounded in your docs..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-ye-teal text-slate-900 text-sm font-medium hover:bg-ye-teal-soft disabled:opacity-60 transition"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}

export default Chatbot;

