import { getEmbedding, generateAnswer } from "./llm.js";

async function test() {
    try {
        const emb = await getEmbedding("Hello from Addis Ababa");
        console.log("Embedding length:", emb.length);

        const answer = await generateAnswer({
            question: "What is Nexora AI?",
            contextText: "Nexora AI is an Ethiopian AI platform for local businesses.",
        });
        console.log("Answer:", answer);
    } catch (e) {
        console.error(e);
    }
}

test();