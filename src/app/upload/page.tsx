"use client";
import { useState, useRef } from "react";
import { api } from "@/lib/api";
import { FileText, Link as LinkIcon, Edit3, CheckCircle, FileUp, Loader, AlertCircle } from "lucide-react";

type UploadType = "note" | "url" | "pdf";

export default function UploadPage() {
  const [uploadType, setUploadType] = useState<UploadType>("note");
  const [title, setTitle] = useState("");
  const [noteText, setNoteText] = useState("");
  const [articleUrl, setArticleUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("title", title || "Untitled");
      formData.append("content_type", uploadType);

      if (uploadType === "note") {
        formData.append("raw_text", noteText);
      } else if (uploadType === "url") {
        formData.append("source_url", articleUrl);
      } else if (uploadType === "pdf" && selectedFile) {
        formData.append("file", selectedFile);
      }

      const res = await api.uploadContent(formData);
      setResult(res);
      // Reset form
      setTitle("");
      setNoteText("");
      setArticleUrl("");
      setSelectedFile(null);
    } catch (e: any) {
      setError(e.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      setUploadType("pdf");
      if (!title) setTitle(file.name.replace(".pdf", ""));
    }
  };

  const tabs: { type: UploadType; label: string; icon: React.ReactNode }[] = [
    { type: "note", label: "Note", icon: <Edit3 size={18} /> },
    { type: "url", label: "Article URL", icon: <LinkIcon size={18} /> },
    { type: "pdf", label: "PDF Upload", icon: <FileText size={18} /> },
  ];

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>
          <span className="gradient-text">Upload Content</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 6 }}>
          Add articles, PDFs, or notes — AI will extract concepts and build your knowledge graph.
        </p>
      </div>

      {/* Type Selector Tabs */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 28,
          background: "var(--bg-secondary)",
          padding: 6,
          borderRadius: 14,
          border: "1px solid var(--border-color)",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setUploadType(tab.type)}
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background:
                uploadType === tab.type
                  ? "linear-gradient(135deg, rgba(0, 210, 255, 0.15), rgba(123, 47, 247, 0.15))"
                  : "transparent",
              color:
                uploadType === tab.type
                  ? "var(--accent-cyan)"
                  : "var(--text-secondary)",
              border:
                uploadType === tab.type
                  ? "1px solid rgba(0, 210, 255, 0.2)"
                  : "1px solid transparent",
              transition: "all 0.2s ease",
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Upload Form */}
      <div className="glass-card" style={{ padding: 32 }}>
        {/* Title Input */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, display: "block", color: "var(--text-secondary)" }}>
            Title
          </label>
          <input
            type="text"
            placeholder="Give your content a title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Content Type Specific */}
        {uploadType === "note" && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, display: "block", color: "var(--text-secondary)" }}>
              Your Note
            </label>
            <textarea
              placeholder="Write your thoughts, ideas, or notes here..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              style={{ minHeight: 200 }}
            />
          </div>
        )}

        {uploadType === "url" && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, display: "block", color: "var(--text-secondary)" }}>
              Article URL
            </label>
            <input
              type="url"
              placeholder="https://example.com/interesting-article"
              value={articleUrl}
              onChange={(e) => setArticleUrl(e.target.value)}
            />
          </div>
        )}

        {uploadType === "pdf" && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, display: "block", color: "var(--text-secondary)" }}>
              PDF File
            </label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragActive ? "var(--accent-cyan)" : "var(--border-color)"}`,
                borderRadius: 14,
                padding: 48,
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.3s ease",
                background: dragActive ? "rgba(0, 210, 255, 0.05)" : "transparent",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setSelectedFile(file);
                    if (!title) setTitle(file.name.replace(".pdf", ""));
                  }
                }}
              />
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 12, color: selectedFile ? "var(--accent-green)" : "var(--text-secondary)" }}>
                {selectedFile ? <CheckCircle size={48} /> : <FileUp size={48} />}
              </div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>
                {selectedFile
                  ? selectedFile.name
                  : "Click or drag & drop your PDF here"}
              </p>
              <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
                {selectedFile
                  ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB`
                  : "PDF files up to 50MB"}
              </p>
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: "100%",
            padding: 16,
            fontSize: 16,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Loader size={20} className="animate-spin" /> Processing with AI...
            </span>
          ) : (
            "Upload & Process"
          )}
        </button>

        {/* Error */}
        {error && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              background: "rgba(255, 107, 157, 0.1)",
              border: "1px solid rgba(255, 107, 157, 0.3)",
              borderRadius: 10,
              color: "#ff6b9d",
              fontSize: 14,
            }}
          >
            <AlertCircle size={18} style={{ display: "inline-block", verticalAlign: "middle", marginRight: 8 }} /> {error}
          </div>
        )}

        {/* Success Result */}
        {result && (
          <div
            style={{
              marginTop: 20,
              padding: 24,
              background: "rgba(0, 245, 212, 0.05)",
              border: "1px solid rgba(0, 245, 212, 0.2)",
              borderRadius: 14,
            }}
          >
            <h3
              style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 700, color: "var(--accent-green)" }}
            >
              <CheckCircle size={18} style={{ display: "inline-block", verticalAlign: "middle", marginRight: 8 }} /> Processed Successfully
            </h3>
            <p style={{ fontSize: 14, margin: "0 0 12px", color: "var(--text-secondary)" }}>
              {result.summary?.slice(0, 200)}...
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {result.concepts?.map((concept: string, i: number) => (
                <span key={i} className="concept-tag">
                  {concept}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
