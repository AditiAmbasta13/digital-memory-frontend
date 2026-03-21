"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

import { LayoutDashboard, UploadCloud, Library, Network, Search, BrainCircuit } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { href: "/upload", label: "Upload", icon: <UploadCloud size={18} /> },
  { href: "/library", label: "Library", icon: <Library size={18} /> },
  { href: "/graph", label: "Knowledge Graph", icon: <Network size={18} /> },
  { href: "/search", label: "Search", icon: <Search size={18} /> },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 260,
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border-color)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        zIndex: 50,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "0 24px", marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: "var(--gradient-1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
            }}
          >
            <BrainCircuit size={22} color="white" />
          </div>
          <div>
            <h1
              style={{
                fontSize: 16,
                fontWeight: 700,
                margin: 0,
                lineHeight: 1.2,
              }}
              className="gradient-text"
            >
              Digital Memory
            </h1>
            <p
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                margin: 0,
              }}
            >
              Knowledge System
            </p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: "0 12px" }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 16px",
                borderRadius: 10,
                textDecoration: "none",
                color: isActive ? "var(--accent-cyan)" : "var(--text-secondary)",
                background: isActive ? "rgba(0, 210, 255, 0.08)" : "transparent",
                fontWeight: isActive ? 600 : 400,
                fontSize: 14,
                transition: "all 0.2s ease",
                marginBottom: 4,
                border: isActive ? "1px solid rgba(0, 210, 255, 0.15)" : "1px solid transparent",
              }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "0 24px" }}>
        <div
          className="glass-card"
          style={{
            padding: 16,
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: 11, color: "var(--text-secondary)", margin: 0 }}>
            Powered by AI
          </p>
          <p style={{ fontSize: 10, color: "var(--border-color)", margin: "4px 0 0" }}>
            NLP · Neo4j · Embeddings
          </p>
        </div>
      </div>
    </aside>
  );
}
