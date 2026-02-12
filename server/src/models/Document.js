import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ["upload", "website"], required: true },
    filename: { type: String }, // only for uploads
    mimeType: { type: String },
    size: { type: Number },
    // who created it
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;

