import { getEmbedding, generateAnswer } from "./llm.js";

async function test() {
  try {
    const emb = await getEmbedding("Hello from Addis Ababa");
    console.log("Embedding length:", emb.length);

    const answer = await generateAnswer({
      question: "What is YeSelam AI?",
      contextText: "YeSelam AI is an Ethiopian AI platform for local businesses.",
    });
    console.log("Answer:", answer);
  } catch (e) {
    console.error(e);
  }
}

test();