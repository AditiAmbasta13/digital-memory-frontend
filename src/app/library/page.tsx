"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { ClipboardList, Edit3, Link as LinkIcon, FileText, Inbox, Trash2 } from "lucide-react";

interface ContentItem {
  id: number;
  title: string;
  content_type: string;
  processed: boolean;
  created_at: string;
  concept_count: number;
  summary_preview: string | null;
}

export default function LibraryPage() {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    api
      .listContent()
      .then(setContent)
      .catch(() => setContent([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "all" ? content : content.filter((c) => c.content_type === filter);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this content?")) return;
    try {
      await api.deleteContent(id);
      setContent(content.filter((c) => c.id !== id));
    } catch (e) {
      alert("Delete failed");
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>
            <span className="gradient-text">Content Library</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 6 }}>
            {content.length} total items in your knowledge base
          </p>
        </div>
        <Link href="/upload">
          <button className="btn-primary">+ Add Content</button>
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["all", "note", "url", "pdf"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={filter === f ? "btn-primary" : "btn-secondary"}
            style={{ textTransform: "capitalize", padding: "8px 18px", fontSize: 13 }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {f === "all" ? <ClipboardList size={16} /> : f === "note" ? <Edit3 size={16} /> : f === "url" ? <LinkIcon size={16} /> : <FileText size={16} />} 
              {f === "all" ? "All" : f === "note" ? "Notes" : f === "url" ? "Articles" : "PDFs"}
            </span>
          </button>
        ))}
      </div>

      {/* Content Grid */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="shimmer" style={{ height: 200, borderRadius: 16 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: 80, color: "var(--text-secondary)" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, color: "var(--border-color)" }}><Inbox size={48} /></div>
          <h3 style={{ margin: 0, fontWeight: 600 }}>No content found</h3>
          <p style={{ marginTop: 8 }}>
            {filter !== "all" ? "Try a different filter or " : ""}
            <Link href="/upload" style={{ color: "var(--accent-cyan)" }}>
              upload something new
            </Link>
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
          {filtered.map((item) => (
            <div
              key={item.id}
              className="glass-card"
              style={{ padding: 24, display: "flex", flexDirection: "column" }}
            >
              {/* Card Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 12 }}>
                <span className={`type-badge ${item.content_type}`}>
                  {item.content_type}
                </span>
                <button
                  onClick={() => handleDelete(item.id)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    fontSize: 16,
                    padding: 4,
                    borderRadius: 6,
                    transition: "color 0.2s",
                  }}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Title */}
              <Link href={`/library/${item.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    margin: "0 0 10px",
                    lineHeight: 1.4,
                    cursor: "pointer",
                    transition: "color 0.2s",
                  }}
                >
                  {item.title}
                </h3>
              </Link>

              {/* Summary Preview */}
              {item.summary_preview && (
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-secondary)",
                    lineHeight: 1.6,
                    margin: "0 0 14px",
                    flex: 1,
                  }}
                >
                  {item.summary_preview.slice(0, 140)}
                  {item.summary_preview.length > 140 ? "..." : ""}
                </p>
              )}

              {/* Footer */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "auto",
                  paddingTop: 12,
                  borderTop: "1px solid var(--border-color)",
                }}
              >
                <span className="concept-tag" style={{ fontSize: 11 }}>
                  {item.concept_count} concepts
                </span>
                <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
