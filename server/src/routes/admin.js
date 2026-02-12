import express from "express";
import multer from "multer";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import Document from "../models/Document.js";
import Chunk from "../models/Chunk.js";
import { embedAndChunkDocument } from "../services/rag.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Upload text file
router.post(
  "/upload",
  requireAuth,
  requireAdmin,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      if (req.file.mimetype !== "text/plain") {
        return res.status(400).json({ message: "Only .txt files are allowed" });
      }

      const text = req.file.buffer.toString("utf-8");

      const doc = await Document.create({
        title: req.file.originalname,
        type: "upload",
        filename: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        createdBy: req.user._id,
      });

      await embedAndChunkDocument({
        documentId: doc._id,
        text,
        sourceType: "upload",
      });

      res.status(201).json({ message: "File uploaded and indexed", documentId: doc._id });
    } catch (err) {
      console.error("Upload error", err);
      res.status(500).json({ message: "Failed to upload and index file" });
    }
  }
);

// Website content: fetch current
router.get("/website-content", requireAuth, requireAdmin, async (req, res) => {
  try {
    const docs = await Document.find({ type: "website" }).sort({ createdAt: -1 }).limit(1);
    const doc = docs[0];
    if (!doc) {
      return res.json({ content: "" });
    }
    const chunks = await Chunk.find({ document: doc._id }).sort({ index: 1 });
    const content = chunks.map((c) => c.text).join("");
    res.json({ content, documentId: doc._id });
  } catch (err) {
    console.error("Get website content error", err);
    res.status(500).json({ message: "Failed to load website content" });
  }
});

// Website content: save & re-index
router.post("/website-content", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { content } = req.body;
    if (typeof content !== "string") {
      return res.status(400).json({ message: "Content is required" });
    }

    // Create a new website document version
    const doc = await Document.create({
      title: "Website content",
      type: "website",
      createdBy: req.user._id,
    });

    await embedAndChunkDocument({
      documentId: doc._id,
      text: content,
      sourceType: "website",
    });

    res.status(201).json({ message: "Website content saved and indexed", documentId: doc._id });
  } catch (err) {
    console.error("Save website content error", err);
    res.status(500).json({ message: "Failed to save website content" });
  }
});

export default router;

