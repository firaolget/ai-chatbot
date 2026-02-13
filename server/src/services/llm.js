import { OpenRouter } from "@openrouter/sdk";
import dotenv from "dotenv";

dotenv.config();

// ────────────────────────────────────────────────
// Configuration
// ────────────────────────────────────────────────
const baseUrl = process.env.LLM_BASE_URL || "https://openrouter.ai/api/v1";
const apiKey = process.env.OPENROUTER_API_KEY;

if (!apiKey) {
  console.warn("⚠️  OPENROUTER_API_KEY is not set in .env → LLM features will fail");
}

const chatModel =
  process.env.LLM_CHAT_MODEL ||
  process.env.OPENROUTER_CHAT_MODEL ||
  "google/gemini-flash-1.5";   // or another available model like "meta-llama/llama-3.1-8b-instruct:free"

const embeddingModel =
  process.env.LLM_EMBEDDING_MODEL ||
  "openai/text-embedding-3-small";

const openrouterClient = new OpenRouter({
  apiKey,
  baseURL: baseUrl,
});

/**
 * Generate vector embedding
 */
export async function getEmbedding(text) {
  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY");
  }

  if (typeof text !== "string" || text.trim() === "") {
    throw new Error("Input text must be a non-empty string");
  }

  try {
    const result = await openrouterClient.embeddings.generate({
      requestBody: {
        model: embeddingModel,
        input: text,
      },
    });

    const vector = result?.data?.[0]?.embedding;

    if (!vector || !Array.isArray(vector)) {
      throw new Error("Invalid or missing embedding vector");
    }

    console.log(`Embedding generated successfully (length: ${vector.length})`);

    return vector;
  } catch (err) {
    console.error("Embedding request failed:", err.message || err);
    throw new Error(`Embedding failed: ${err.message || "Unknown error"}`);
  }
}

/**
 * Generate chat answer with context & history
 */
export async function generateAnswer({ question, contextText = "", chatHistory = [] }) {
  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY");
  }

  const systemPrompt = `
You are a helpful assistant for "YeSelam AI" – an Ethiopian AI product.
Answer using **only** the provided context.
If not in context, say: "I don't have enough information based on available data."
Be concise, friendly, clear, trustworthy.
  `.trim();

  const contextBlock = contextText.trim()
    ? `Context from knowledge base:\n${contextText}\n`
    : "No additional context available.\n";

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "system", content: contextBlock },
  ];

  if (Array.isArray(chatHistory) && chatHistory.length > 0) {
    const recent = chatHistory.slice(-6);
    for (const msg of recent) {
      messages.push({
        role: msg.role === "assistant" ? "assistant" : "user",
        content: msg.content,
      });
    }
  }

  messages.push({ role: "user", content: question });

  try {
    const completion = await openrouterClient.chat.send({
      chatGenerationParams: {
        model: chatModel,
        messages,
        temperature: 0.3,
        max_tokens: 1200,
      }
    });

    const answer = completion?.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      throw new Error("No content returned from model");
    }

    return answer;
  } catch (err) {
    console.error("Chat completion error:", err.message || err);
    throw new Error(`Failed to generate answer: ${err.message || "Unknown error"}`);
  }
}