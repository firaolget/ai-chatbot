import axios from "axios";

// Generic OpenAI-compatible config (defaults wired for OpenRouter)
const baseUrl = process.env.LLM_BASE_URL || process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
const apiKey = process.env.LLM_API_KEY || process.env.OPENROUTER_API_KEY || "";

if (!apiKey) {
  console.warn("LLM_API_KEY / OPENROUTER_API_KEY is not set. LLM calls will fail until you configure it.");
}

const chatModel =
  process.env.LLM_CHAT_MODEL ||
  process.env.OPENROUTER_CHAT_MODEL ||
  // Good default on OpenRouter: fast and relatively cheap GPT‑4.1 mini
  "openai/gpt-4.1-mini";

const embeddingModel =
  process.env.LLM_EMBEDDING_MODEL ||
  process.env.OPENROUTER_EMBEDDING_MODEL ||
  // Good default on OpenRouter: cheap, strong embedding model
  "openai/text-embedding-3-small";

export async function getEmbedding(text) {
  if (!apiKey) {
    throw new Error("Missing LLM_API_KEY / OPENROUTER_API_KEY");
  }

  const resp = await axios.post(
    `${baseUrl}/embeddings`,
    {
      model: embeddingModel,
      input: text,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Optional but recommended by OpenRouter
        "HTTP-Referer": process.env.LLM_APP_URL || process.env.OPENROUTER_APP_URL || "",
        "X-Title": process.env.LLM_APP_NAME || process.env.OPENROUTER_APP_NAME || "YeSelam AI",
      },
    }
  );

  const vector = resp.data?.data?.[0]?.embedding;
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

  const resp = await axios.post(
    `${baseUrl}/chat/completions`,
    {
      model: chatModel,
      messages,
      temperature: 0.3,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.LLM_APP_URL || process.env.OPENROUTER_APP_URL || "",
        "X-Title": process.env.LLM_APP_NAME || process.env.OPENROUTER_APP_NAME || "YeSelam AI",
      },
    }
  );

  const answer = resp.data?.choices?.[0]?.message?.content?.trim();
  if (!answer) {
    throw new Error("No answer returned from LLM provider");
  }
  return answer;
}

