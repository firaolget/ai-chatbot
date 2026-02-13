import Chunk from "../models/Chunk.js";
import { getEmbedding } from "./llm.js";

function cosineSimilarity(a, b) {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export async function embedAndChunkDocument({ documentId, text, sourceType }) {
  // simple character-based chunking
  const maxChunkSize = 800;
  const overlap = 100;
  const chunks = [];

  let start = 0;
  let index = 0;
  const totalLength = text.length;

  if (totalLength === 0) {
    return;
  }

  while (start < totalLength) {
    const end = Math.min(start + maxChunkSize, totalLength);
    const chunkText = text.slice(start, end);
    chunks.push({ index, text: chunkText });
    index += 1;

    if (end === totalLength) {
      break; // reached the end; avoid infinite loop for short texts
    }

    start = end - overlap;
    if (start < 0) start = 0;
    if (start >= totalLength) {
      break;
    }
  }

  for (const c of chunks) {
    const embedding = await getEmbedding(c.text);
    await Chunk.create({
      document: documentId,
      text: c.text,
      sourceType,
      index: c.index,
      embedding,
    });
  }
}

export async function retrieveRelevantChunks(question, { limit = 5 } = {}) {
  const queryEmbedding = await getEmbedding(question);

  // Fetch all chunks (simple approach; good enough for small – medium size)
  const allChunks = await Chunk.find({});

  const scored = allChunks.map((c) => {
    const sim = cosineSimilarity(queryEmbedding, c.embedding);
    // Boost uploads over website content
    const boost = c.sourceType === "upload" ? 0.15 : 0;
    return { chunk: c, score: sim + boost };
  });

  scored.sort((a, b) => b.score - a.score);

  const top = scored.slice(0, limit).filter((s) => s.score > 0);
  const contextText = top
    .map((s) => {
      const label = s.chunk.sourceType === "upload" ? "Uploaded document" : "Website content";
      return `${label} snippet:\n${s.chunk.text}`;
    })
    .join("\n\n---\n\n");

  return { chunks: top.map((s) => s.chunk), contextText };
}

