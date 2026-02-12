import React, { useEffect, useState } from "react";
import { api } from "../api";

function AdminPanel() {
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [websiteContent, setWebsiteContent] = useState("");
  const [savingContent, setSavingContent] = useState(false);
  const [statusContent, setStatusContent] = useState("");

  useEffect(() => {
    const loadWebsiteContent = async () => {
      try {
        const res = await api.get("/admin/website-content");
        setWebsiteContent(res.data.content || "");
      } catch (err) {
        // ignore on first load
      }
    };
    loadWebsiteContent();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    if (file.type !== "text/plain") {
      setUploadStatus("Only .txt files are allowed.");
      return;
    }
    setUploadStatus("Uploading and indexing...");
    try {
      const formData = new FormData();
      formData.append("file", file);
      await api.post("/admin/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadStatus("File uploaded and indexed successfully.");
      setFile(null);
    } catch (err) {
      setUploadStatus(
        err.response?.data?.message || "Failed to upload and index file."
      );
    }
  };

  const handleSaveWebsiteContent = async (e) => {
    e.preventDefault();
    setSavingContent(true);
    setStatusContent("Saving and indexing website content...");
    try {
      await api.post("/admin/website-content", { content: websiteContent });
      setStatusContent("Website content saved and indexed.");
    } catch (err) {
      setStatusContent(
        err.response?.data?.message || "Failed to save website content."
      );
    } finally {
      setSavingContent(false);
    }
  };

  return (
    <div className="bg-slate-900/70 rounded-2xl border border-ye-teal/40 shadow-xl p-4 space-y-4">
      <h3 className="text-sm font-semibold text-ye-teal mb-1">
        Admin knowledge
      </h3>
      <p className="text-[11px] text-slate-300 mb-2">
        Upload .txt files and maintain a short website knowledge block. The
        chatbot will always trust uploads first, then this site content.
      </p>

      <form onSubmit={handleUpload} className="space-y-2">
        <label className="block text-[11px] text-slate-300">
          Upload .txt document
        </label>
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full text-xs text-slate-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-ye-teal/90 file:text-slate-900 hover:file:bg-ye-teal-soft"
        />
        <button
          type="submit"
          className="mt-1 inline-flex items-center px-3 py-1.5 rounded-full bg-slate-800 text-[11px] text-slate-100 border border-slate-700 hover:bg-slate-700 transition"
        >
          Upload &amp; index
        </button>
        {uploadStatus && (
          <div className="text-[11px] text-slate-300 mt-1">{uploadStatus}</div>
        )}
      </form>

      <form onSubmit={handleSaveWebsiteContent} className="space-y-2">
        <label className="block text-[11px] text-slate-300">
          Website content knowledge
        </label>
        <textarea
          rows={6}
          className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-ye-teal"
          value={websiteContent}
          onChange={(e) => setWebsiteContent(e.target.value)}
          placeholder="Short, up-to-date description of your product, pricing, locations, etc. This will be used if no uploaded doc covers the question."
        />
        <button
          type="submit"
          disabled={savingContent}
          className="inline-flex items-center px-3 py-1.5 rounded-full bg-ye-teal text-[11px] text-slate-900 font-medium hover:bg-ye-teal-soft disabled:opacity-60 transition"
        >
          {savingContent ? "Saving..." : "Save website content"}
        </button>
        {statusContent && (
          <div className="text-[11px] text-slate-300 mt-1">
            {statusContent}
          </div>
        )}
      </form>
    </div>
  );
}

export default AdminPanel;

