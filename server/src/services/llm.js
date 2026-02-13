import axios from "axios";
import { OpenRouter } from "@openrouter/sdk";

import dotenv from "dotenv";
dotenv.config();


// Generic OpenAI-compatible config (defaults wired for OpenRouter)
const baseUrl = process.env.LLM_BASE_URL || process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) {
  console.warn("LLM_API_KEY / OPENROUTER_API_KEY is not set. LLM calls will fail until you configure it.");
}

// Default chat model: use the Gemini model you requested
const chatModel =
  process.env.LLM_CHAT_MODEL ||
  process.env.OPENROUTER_CHAT_MODEL ||
  "google/gemini-2.0-flash-exp";

// Default embedding model: keep a cheap OpenAI embedding model via OpenRouter
const embeddingModel =
  process.env.LLM_EMBEDDING_MODEL ||
  process.env.OPENROUTER_EMBEDDING_MODEL ||
  "openai/text-embedding-3-small";

const openrouterClient = new OpenRouter({
  apiKey,
  baseURL: baseUrl,
});

export async function getEmbedding(text) {
  if (!apiKey) {
    throw new Error("Missing LLM_API_KEY / OPENROUTER_API_KEY");
  }

  // Use the official SDK for embeddings
  const resp = await openrouterClient.embeddings.generate({
    requestBody: {
      model: embeddingModel,
      input: text,
    }
  });

  const vector = resp.data?.[0]?.embedding;
  if (!vector) {
    throw new Error("No embedding returned from LLM provider");
  }
  return vector;
}

export async function generateAnswer({ question, contextText, chatHistory }) {
  if (!apiKey) {
    throw new Error("Missing LLM_API_KEY / OPENROUTER_API_KEY");
  }

  const systemPrompt =
    "You are a helpful assistant for an Ethiopian AI landing page product called 'YeSelam AI'. " +
    "Answer the user's question ONLY using the provided context. " +
    "If the answer is not in the context, say you don't know based on the available information. " +
    "Be concise, friendly, and trustworthy.";

  const messages = [
    { role: "system", content: systemPrompt },
    {
      role: "system",
      content:
        "Context from knowledge base:\n" +
        (contextText || "No context available."),
    },
  ];

  // Optionally include a bit of short chat history (last few messages) for continuity
  if (Array.isArray(chatHistory) && chatHistory.length > 0) {
    const lastFew = chatHistory.slice(-6);
    for (const m of lastFew) {
      messages.push({ role: m.role === "assistant" ? "assistant" : "user", content: m.content });
    }
  }

  messages.push({ role: "user", content: question });

  // Use the official SDK for chat (non-streaming; simpler for this app)
  const resp = await openrouterClient.chat.completions.generate({
    model: chatModel,
    messages,
    temperature: 0.3,
    stream: false,
  });

  const answer = resp.choices?.[0]?.message?.content?.trim();
  if (!answer) {
    throw new Error("No answer returned from LLM provider");
  }
  return answer;
}

