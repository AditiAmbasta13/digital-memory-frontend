"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Search, Loader, SearchX, Lightbulb, MessageSquare, Target, RefreshCw, BarChart2 } from "lucide-react";

interface SearchResult {
  document_id: number;
  title: string;
  content_type: string;
  snippet: string;
  score: number;
  concepts?: string[];
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [total, setTotal] = useState(0);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await api.search(query);
      setResults(data.results);
      setTotal(data.total);
    } catch {
      setResults([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score > 0.8) return "#00f5d4";
    if (score > 0.5) return "#00d2ff";
    if (score > 0.3) return "#7b2ff7";
    return "#ff6b9d";
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 36, textAlign: "center" }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0 }}>
          <span className="gradient-text">Semantic Search</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 15, marginTop: 8 }}>
          Search your knowledge base using natural language
        </p>
      </div>

      {/* Search Bar */}
      <div
        className="gradient-border"
        style={{
          display: "flex",
          alignItems: "center",
          background: "var(--bg-secondary)",
          marginBottom: 32,
        }}
      >
        <input
          type="text"
          placeholder="Ask a question or describe what you're looking for..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          style={{
            flex: 1,
            padding: "18px 24px",
            fontSize: 16,
            border: "none",
            background: "transparent",
            borderRadius: "16px 0 0 16px",
          }}
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          style={{
            padding: "18px 28px",
            background: "var(--gradient-1)",
            color: "white",
            border: "none",
            borderRadius: "0 14px 14px 0",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 15,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {loading ? <Loader size={18} className="animate-spin" /> : <Search size={18} />} Search
          </span>
        </button>
      </div>

      {/* Results */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer" style={{ height: 120, borderRadius: 16 }} />
          ))}
        </div>
      ) : searched && results.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, color: "var(--border-color)" }}><SearchX size={48} /></div>
          <h3 style={{ margin: 0, color: "var(--text-secondary)" }}>No results found</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8 }}>
            Try a different search query or upload more content
          </p>
        </div>
      ) : (
        <>
          {searched && (
            <div style={{ marginBottom: 20, fontSize: 14, color: "var(--text-secondary)" }}>
              Found <strong style={{ color: "var(--accent-cyan)" }}>{total}</strong> results for &ldquo;
              <strong>{query}</strong>&rdquo;
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {results.map((result, i) => (
              <Link
                key={i}
                href={`/library/${result.document_id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div
                  className="glass-card"
                  style={{ padding: 24, cursor: "pointer" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span className={`type-badge ${result.content_type}`}>
                        {result.content_type}
                      </span>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{result.title}</h3>
                    </div>

                    {/* Score indicator */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 60,
                          height: 6,
                          borderRadius: 3,
                          background: "var(--bg-primary)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${result.score * 100}%`,
                            height: "100%",
                            background: getScoreColor(result.score),
                            borderRadius: 3,
                            transition: "width 0.5s ease",
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: getScoreColor(result.score),
                          minWidth: 40,
                        }}
                      >
                        {(result.score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  <p
                    style={{
                      fontSize: 14,
                      color: "var(--text-secondary)",
                      lineHeight: 1.7,
                      margin: 0,
                    }}
                  >
                    {result.snippet}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* Search Tips */}
      {!searched && (
        <div className="glass-card" style={{ padding: 28, marginTop: 20 }}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 700, margin: "0 0 16px" }}><Lightbulb size={18} className="text-yellow-400" /> Search Tips</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            {[
              { icon: <MessageSquare size={22} className="text-blue-400" />, title: "Natural Language", desc: "Ask questions like you normally would" },
              { icon: <Target size={22} className="text-red-400" />, title: "Be Specific", desc: "More specific queries yield better results" },
              { icon: <RefreshCw size={22} className="text-green-400" />, title: "Try Synonyms", desc: "Different words can find different results" },
              { icon: <BarChart2 size={22} className="text-purple-400" />, title: "Score Matters", desc: "Higher scores = more relevant matches" },
            ].map((tip, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 12,
                  padding: 14,
                  background: "var(--bg-secondary)",
                  borderRadius: 10,
                  border: "1px solid var(--border-color)",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>{tip.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{tip.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>{tip.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
