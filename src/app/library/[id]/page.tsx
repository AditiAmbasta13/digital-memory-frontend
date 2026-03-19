"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

interface ContentDetail {
  id: number;
  title: string;
  content_type: string;
  source_url: string | null;
  raw_text: string;
  processed: boolean;
  created_at: string;
  summary: string | null;
  concepts: Array<{ name: string; category: string; relevance: number }>;
}

export default function ContentDetailPage() {
  const params = useParams();
  const [content, setContent] = useState<ContentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFullText, setShowFullText] = useState(false);

  useEffect(() => {
    const id = Number(params.id);
    if (id) {
      api
        .getContent(id)
        .then(setContent)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [params.id]);

  if (loading) {
    return (
      <div>
        <div className="shimmer" style={{ height: 40, width: 300, marginBottom: 20 }} />
        <div className="shimmer" style={{ height: 200, marginBottom: 20 }} />
        <div className="shimmer" style={{ height: 150 }} />
      </div>
    );
  }

  if (!content) {
    return (
      <div style={{ textAlign: "center", padding: 80 }}>
        <div style={{ fontSize: 48 }}>📭</div>
        <h2>Content not found</h2>
        <Link href="/library" style={{ color: "var(--accent-cyan)" }}>Back to Library</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: 24, fontSize: 13, color: "var(--text-secondary)" }}>
        <Link href="/library" style={{ color: "var(--accent-cyan)", textDecoration: "none" }}>
          ← Library
        </Link>
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "start", gap: 16, marginBottom: 28 }}>
        <span className={`type-badge ${content.content_type}`} style={{ marginTop: 4 }}>
          {content.content_type}
        </span>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>{content.title}</h1>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "6px 0 0" }}>
            Added {new Date(content.created_at).toLocaleString()}
            {content.source_url && (
              <>
                {" · "}
                <a href={content.source_url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-cyan)" }}>
                  Source ↗
                </a>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Summary */}
      {content.summary && (
        <div className="glass-card glow-cyan" style={{ padding: 28, marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <span>✨</span> AI Summary
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0, color: "var(--text-secondary)" }}>
            {content.summary}
          </p>
        </div>
      )}

      {/* Concepts */}
      {content.concepts.length > 0 && (
        <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <span>💡</span> Extracted Concepts ({content.concepts.length})
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {content.concepts.map((concept, i) => (
              <span
                key={i}
                className="concept-tag"
                style={{
                  opacity: 0.5 + concept.relevance * 0.5,
                }}
                title={`Category: ${concept.category} | Relevance: ${(concept.relevance * 100).toFixed(0)}%`}
              >
                {concept.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Raw Text */}
      <div className="glass-card" style={{ padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <span>📃</span> Full Content
          </h2>
          <button className="btn-secondary" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setShowFullText(!showFullText)}>
            {showFullText ? "Collapse" : "Expand"}
          </button>
        </div>
        <div
          style={{
            fontSize: 14,
            lineHeight: 1.8,
            color: "var(--text-secondary)",
            maxHeight: showFullText ? "none" : 200,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{content.raw_text}</p>
          {!showFullText && (
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: 60,
                background: "linear-gradient(transparent, var(--glass-bg))",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
