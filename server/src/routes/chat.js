import express from "express";
import { requireAuth } from "../middleware/auth.js";
import Conversation from "../models/Conversation.js";
import { retrieveRelevantChunks } from "../services/rag.js";
import { generateAnswer } from "../services/llm.js";

const router = express.Router();

// Get existing conversation for current user
router.get("/", requireAuth, async (req, res) => {
  try {
    const convo = await Conversation.findOne({ user: req.user._id });
    if (!convo) {
      return res.json({ messages: [] });
    }
    res.json({ messages: convo.messages || [] });
  } catch (err) {
    console.error("Load conversation error", err);
    res.status(500).json({ message: "Failed to load chat history" });
  }
});

// Send a new user message and get assistant reply
router.post("/", requireAuth, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ message: "Message is required" });
    }

    let convo = await Conversation.findOne({ user: req.user._id });
    if (!convo) {
      convo = await Conversation.create({
        user: req.user._id,
        messages: [],
      });
    }

    // Append user message
    convo.messages.push({ role: "user", content: message });

    // Limit history size in DB (keep it simple but bounded)
    if (convo.messages.length > 200) {
      convo.messages = convo.messages.slice(-200);
    }

    // Retrieve relevant context
    const { contextText } = await retrieveRelevantChunks(message, { limit: 5 });

    // Generate answer
    const answerText = await generateAnswer({
      question: message,
      contextText,
      chatHistory: convo.messages,
    });

    // Append assistant message
    convo.messages.push({ role: "assistant", content: answerText });
    await convo.save();

    res.json({
      messages: convo.messages,
      answer: answerText,
    });
  } catch (err) {
    console.error("Chat error", err);
    res.status(500).json({ message: "Failed to process chat message" });
  }
});

// Clear conversation for current user
router.post("/clear", requireAuth, async (req, res) => {
  try {
    await Conversation.deleteOne({ user: req.user._id });
    res.json({ message: "Conversation cleared" });
  } catch (err) {
    console.error("Clear conversation error", err);
    res.status(500).json({ message: "Failed to clear conversation" });
  }
});

export default router;

