"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { FileText, CheckCircle, CircleDot, Link as LinkIcon, UploadCloud, BrainCircuit, Search, Inbox, Zap, ClipboardList } from "lucide-react";

interface Stats {
  total_documents: number;
  processed_documents: number;
  graph_nodes: number;
  graph_edges: number;
}

interface ContentItem {
  id: number;
  title: string;
  content_type: string;
  processed: boolean;
  created_at: string;
  concept_count: number;
  summary_preview: string | null;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentContent, setRecentContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, c] = await Promise.all([
          api.stats().catch(() => null),
          api.listContent().catch(() => []),
        ]);
        setStats(s);
        setRecentContent(c.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const statCards = [
    { label: "Documents", value: stats?.total_documents ?? 0, icon: <FileText size={28} />, color: "#38bdf8" },
    { label: "Processed", value: stats?.processed_documents ?? 0, icon: <CheckCircle size={28} />, color: "#0ea5e9" },
    { label: "Graph Nodes", value: stats?.graph_nodes ?? 0, icon: <CircleDot size={28} />, color: "#3b82f6" },
    { label: "Connections", value: stats?.graph_edges ?? 0, icon: <LinkIcon size={28} />, color: "#2563eb" },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, lineHeight: 1.2 }}>
          Welcome to <span className="gradient-text">Digital Memory</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 16, marginTop: 8 }}>
          Your AI-powered knowledge management system
        </p>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 20,
          marginBottom: 40,
        }}
      >
        {statCards.map((card, i) => (
          <div
            key={i}
            className="glass-card"
            style={{
              padding: 24,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -20,
                right: -20,
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: card.color,
                opacity: 0.06,
              }}
            />
            <div style={{ fontSize: 28, marginBottom: 8 }}>{card.icon}</div>
            <div
              style={{
                fontSize: 36,
                fontWeight: 800,
                color: card.color,
                lineHeight: 1,
              }}
            >
              {loading ? <div className="shimmer" style={{ width: 60, height: 36 }} /> : card.value}
            </div>
            <div
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                marginTop: 6,
                fontWeight: 500,
              }}
            >
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions + Recent Content */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Quick Actions */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, fontWeight: 700, marginBottom: 20, margin: "0 0 20px" }}>
            <Zap size={20} className="text-cyan-400" /> Quick Actions
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Link href="/upload" style={{ textDecoration: "none" }}>
              <div
                className="gradient-border"
                style={{
                  padding: 16,
                  background: "var(--bg-card)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  transition: "transform 0.2s",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10, background: "rgba(56, 189, 248, 0.1)", color: "#38bdf8" }}><UploadCloud size={24} /></span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Upload Content</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    Add PDFs, articles, or notes
                  </div>
                </div>
              </div>
            </Link>
            <Link href="/graph" style={{ textDecoration: "none" }}>
              <div
                className="gradient-border"
                style={{
                  padding: 16,
                  background: "var(--bg-card)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  transition: "transform 0.2s",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10, background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}><BrainCircuit size={24} /></span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Explore Knowledge Graph</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    Visualize connections between ideas
                  </div>
                </div>
              </div>
            </Link>
            <Link href="/search" style={{ textDecoration: "none" }}>
              <div
                className="gradient-border"
                style={{
                  padding: 16,
                  background: "var(--bg-card)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  transition: "transform 0.2s",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10, background: "rgba(37, 99, 235, 0.1)", color: "#2563eb" }}><Search size={24} /></span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Semantic Search</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    Search your knowledge naturally
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Content */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, fontWeight: 700, marginBottom: 20, margin: "0 0 20px" }}>
            <ClipboardList size={20} className="text-blue-400" /> Recent Content
          </h2>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="shimmer" style={{ height: 56, borderRadius: 10 }} />
              ))}
            </div>
          ) : recentContent.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: 40,
                color: "var(--text-secondary)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 12, color: "var(--border-color)" }}><Inbox size={48} /></div>
              <p style={{ margin: 0 }}>No content yet. Start by uploading something!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recentContent.map((item) => (
                <Link
                  key={item.id}
                  href={`/library/${item.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "12px 16px",
                      borderRadius: 10,
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-color)",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span
                        className={`type-badge ${item.content_type}`}
                      >
                        {item.content_type}
                      </span>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>
                        {item.title.length > 40
                          ? item.title.slice(0, 40) + "..."
                          : item.title}
                      </span>
                    </div>
                    <span
                      className="concept-tag"
                      style={{ fontSize: 11 }}
                    >
                      {item.concept_count} concepts
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
