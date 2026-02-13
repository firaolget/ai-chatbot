import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema(
  {
    document: { type: mongoose.Schema.Types.ObjectId, ref: "Document", required: true },
    text: { type: String, required: true },
    sourceType: { type: String, enum: ["upload", "website"], required: true },
    index: { type: Number, default: 0 },
    embedding: {
      type: [Number],
      required: true,
    },
  },
  { timestamps: true }
);

const Chunk = mongoose.model("Chunk", chunkSchema);

export default Chunk;

 