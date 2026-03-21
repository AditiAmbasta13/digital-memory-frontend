"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { api } from "@/lib/api";
import { BrainCircuit, Network, Bot, Sparkles, X, ArrowDown, Activity, Target, Zap, BookOpen, Fingerprint, Lightbulb, Compass, Database } from "lucide-react";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  color?: string;
  category?: string;
  is_main?: boolean;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
  weight: number;
}

interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

interface ExplainSection {
  category: string;
  color: string;
  icon: string;
  points: string[];
}

// ── Canvas height: fill viewport minus the header (≈ 110px) ─────────────────
const CANVAS_CSS_H = typeof window !== "undefined"
  ? Math.max(420, Math.min(680, window.innerHeight - 115))
  : 600;

export default function GraphPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<number[]>([]);

  const [graphData, setGraphData] = useState<GraphData>({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<ExplainSection[]>([]);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainFetched, setExplainFetched] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const EXPLANATION_ICONS = [
    <Activity size={18} key={0} />,
    <Target size={18} key={1} />,
    <Zap size={18} key={2} />,
    <BookOpen size={18} key={3} />,
    <Fingerprint size={18} key={4} />,
    <Lightbulb size={18} key={5} />,
    <Compass size={18} key={6} />,
    <Database size={18} key={7} />,
  ];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<GraphNode[]>([]);
  const edgesRef = useRef<GraphEdge[]>([]);
  const animFrameRef = useRef<number>(0);
  const dprRef = useRef<number>(1);

  // Default zoom 0.8
  const zoomRef = useRef<number>(0.8);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoomDisplay, setZoomDisplay] = useState(80);
  const isPanningRef = useRef(false);
  const panStartRef = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);
  const dragRef = useRef<{ node: GraphNode | null; offsetX: number; offsetY: number }>({
    node: null, offsetX: 0, offsetY: 0,
  });

  const screenToWorld = useCallback((sx: number, sy: number) => {
    const z = zoomRef.current;
    const { x: px, y: py } = panRef.current;
    return { x: (sx - px) / z, y: (sy - py) / z };
  }, []);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    dprRef.current = dpr;
    const cssW = canvas.offsetWidth || 900;
    canvas.width = cssW * dpr;
    canvas.height = CANVAS_CSS_H * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);
  }, []);

  const [docsLoaded, setDocsLoaded] = useState(false);

  // Fetch available documents on initial load
  useEffect(() => {
    api.listContent().then((docs) => {
      setDocuments(docs || []);
      // Auto-select up to 3 most recent documents by default
      const recentIds = (docs || []).slice(0, 3).map((d: any) => d.id);
      setSelectedDocIds(recentIds);
      setDocsLoaded(true);
    }).catch(err => {
      console.error(err);
      setDocsLoaded(true);
    });
  }, []);

  // Fetch graph data whenever selected documents change
  useEffect(() => {
    if (!docsLoaded) return;
    
    setLoading(true);
    api
      .getGraph(200, selectedDocIds)
      .then((data: GraphData) => {
        const centerX = 450;
        const centerY = CANVAS_CSS_H / 2;
        data.nodes.forEach((node: GraphNode) => {
          node.x = centerX + (Math.random() - 0.5) * 600;
          node.y = centerY + (Math.random() - 0.5) * 400;
          node.vx = 0;
          node.vy = 0;
        });
        setGraphData(data);
        nodesRef.current = data.nodes;
        edgesRef.current = data.edges;
      })
      .catch(() => setGraphData({ nodes: [], edges: [] }))
      .finally(() => setLoading(false));
  }, [selectedDocIds, docsLoaded]);

  // Fetch AI explanation
  useEffect(() => {
    if (graphData.nodes.length > 0) {
      setExplainLoading(true);
      api.getGraphExplanation(selectedDocIds)
        .then((res: any) => setExplanation(res.sections || []))
        .catch(() => setExplanation([]))
        .finally(() => setExplainLoading(false));
    } else {
      setExplanation([]);
    }
  }, [graphData.nodes.length, selectedDocIds]);

  const simulate = useCallback(() => {
    const nodes = nodesRef.current;
    const edges = edgesRef.current;
    if (nodes.length === 0) return;

    const centerX = 450;
    const centerY = CANVAS_CSS_H / 2;

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const isMain = node.is_main === true || node.type === "main";
      const gravityStrength = isMain ? 0.012 : 0.001;
      node.vx! += (centerX - node.x!) * gravityStrength;
      node.vy! += (centerY - node.y!) * gravityStrength;

      for (let j = i + 1; j < nodes.length; j++) {
        const other = nodes[j];
        const dx = node.x! - other.x!;
        const dy = node.y! - other.y!;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = 800 / (dist * dist);
        node.vx! += (dx / dist) * force;
        node.vy! += (dy / dist) * force;
        other.vx! -= (dx / dist) * force;
        other.vy! -= (dy / dist) * force;
      }
    }

    for (const edge of edges) {
      const source = nodes.find((n) => n.id === edge.source);
      const target = nodes.find((n) => n.id === edge.target);
      if (source && target) {
        const dx = target.x! - source.x!;
        const dy = target.y! - source.y!;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.005;
        source.vx! += (dx / dist) * force;
        source.vy! += (dy / dist) * force;
        target.vx! -= (dx / dist) * force;
        target.vy! -= (dy / dist) * force;
      }
    }

    for (const node of nodes) {
      if (dragRef.current.node?.id === node.id) continue;
      node.vx! *= 0.85;
      node.vy! *= 0.85;
      node.x! += node.vx!;
      node.y! += node.vy!;
      node.x = Math.max(30, Math.min(870, node.x!));
      node.y = Math.max(30, Math.min(CANVAS_CSS_H - 30, node.y!));
    }

    draw();
    animFrameRef.current = requestAnimationFrame(simulate);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const nodes = nodesRef.current;
    const edges = edgesRef.current;
    const zoom = zoomRef.current;
    const { x: panX, y: panY } = panRef.current;
    const cssW = canvas.offsetWidth || 900;
    ctx.clearRect(0, 0, cssW, CANVAS_CSS_H);

    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    // Draw edges
    for (const edge of edges) {
      const source = nodes.find((n) => n.id === edge.source);
      const target = nodes.find((n) => n.id === edge.target);
      if (!source || !target || source.x === undefined || target.x === undefined) continue;
      // Skip edges connected to hidden doc_ nodes
      if (source.type === "document" || target.type === "document") continue;
      if (source.id.startsWith("doc_") || target.id.startsWith("doc_")) continue;

      const isHighlighted = hoveredNode === source.id || hoveredNode === target.id;
      const sx = source.x, sy = source.y!;
      const tx = target.x, ty = target.y!;
      const midX = (sx + tx) / 2;
      const midY = (sy + ty) / 2;
      const angle = Math.atan2(ty - sy, tx - sx);

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = isHighlighted ? "rgba(0, 210, 255, 0.6)" : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = isHighlighted ? 2 : 1;
      ctx.stroke();

      if (isHighlighted) {
        const arrowLen = 8;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - arrowLen * Math.cos(angle - 0.4), ty - arrowLen * Math.sin(angle - 0.4));
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - arrowLen * Math.cos(angle + 0.4), ty - arrowLen * Math.sin(angle + 0.4));
        ctx.strokeStyle = "rgba(0, 210, 255, 0.8)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Labels visible from 100% zoom (zoomRef >= 1.0)
      const label: string = (edge as any).label || edge.label || "";
      if (label && label !== "CONTAINS" && zoom >= 1.0) {
        ctx.save();
        ctx.translate(midX, midY);
        const textAngle = Math.abs(angle) > Math.PI / 2 ? angle + Math.PI : angle;
        ctx.rotate(textAngle);
        ctx.font = "9px Inter";
        ctx.textAlign = "center";
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = "rgba(10, 10, 26, 0.7)";
        ctx.fillRect(-tw / 2 - 3, -8, tw + 6, 11);
        ctx.fillStyle = isHighlighted ? "rgba(0, 210, 255, 0.95)" : "rgba(255, 255, 255, 0.4)";
        ctx.fillText(label, 0, 0);
        ctx.restore();
      } else if (label === "CONTAINS" && isHighlighted) {
        ctx.beginPath();
        ctx.arc(midX, midY, 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 210, 255, 0.5)";
        ctx.fill();
      }
    }

    // Draw nodes
    for (const node of nodes) {
      if (!node.x || !node.y) continue;
      if (node.type === "document" || node.id.startsWith("doc_")) continue;

      const isHovered = hoveredNode === node.id;
      const isMain = node.is_main === true || node.type === "main";
      const baseRadius = isMain ? 9 : 7;
      const displayRadius = isHovered ? baseRadius + 3 : baseRadius;
      const nodeColor = node.color || (isMain ? "#FFD700" : "#00d2ff");

      // Glow
      if (isMain || isHovered) {
        const glowSize = isMain ? 8 : 10;
        const glowLayers = isMain ? 2 : 1;
        for (let g = glowLayers; g >= 1; g--) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, displayRadius + g * (glowSize / glowLayers), 0, Math.PI * 2);
          const gradient = ctx.createRadialGradient(
            node.x, node.y, displayRadius,
            node.x, node.y, displayRadius + g * (glowSize / glowLayers)
          );
          gradient.addColorStop(0, nodeColor + (isMain ? "55" : "44"));
          gradient.addColorStop(1, "transparent");
          ctx.fillStyle = gradient;
          ctx.fill();
        }
      }

      // Node fill
      ctx.beginPath();
      ctx.arc(node.x, node.y, displayRadius, 0, Math.PI * 2);
      if (isMain) {
        const grad = ctx.createRadialGradient(
          node.x - displayRadius * 0.3, node.y - displayRadius * 0.3, 0,
          node.x, node.y, displayRadius
        );
        grad.addColorStop(0, "#fff7aa");
        grad.addColorStop(0.5, "#FFD700");
        grad.addColorStop(1, "#b8860b");
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = nodeColor;
      }
      ctx.fill();

      // Label
      const maxChars = isMain ? 22 : 18;
      const label = node.label.length > maxChars ? node.label.slice(0, maxChars) + "…" : node.label;
      ctx.fillStyle = isMain ? "#FFD700" : isHovered ? "#ffffff" : "rgba(255, 255, 255, 0.75)";
      ctx.font = isMain ? "bold 12px Inter" : isHovered ? "bold 12px Inter" : "11px Inter";
      ctx.textAlign = "center";
      ctx.fillText(label, node.x, node.y + displayRadius + 14);
    }

    ctx.restore();
  }, [hoveredNode]);

  useEffect(() => {
    if (graphData.nodes.length > 0) {
      setupCanvas();
      animFrameRef.current = requestAnimationFrame(simulate);
      return () => cancelAnimationFrame(animFrameRef.current);
    }
  }, [graphData, simulate, setupCanvas]);

  const getNodeAtPosition = (sx: number, sy: number) => {
    const { x: wx, y: wy } = screenToWorld(sx, sy);
    for (const node of nodesRef.current) {
      if (!node.x || !node.y) continue;
      if (node.type === "document" || node.id.startsWith("doc_")) continue;
      const dx = node.x - wx;
      const dy = node.y - wy;
      if (dx * dx + dy * dy < 225) return node;
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { x: wx, y: wy } = screenToWorld(sx, sy);

    if (dragRef.current.node) {
      dragRef.current.node.x = wx;
      dragRef.current.node.y = wy;
      dragRef.current.node.vx = 0;
      dragRef.current.node.vy = 0;
      return;
    }

    if (isPanningRef.current && panStartRef.current) {
      panRef.current = {
        x: panStartRef.current.px + (sx - panStartRef.current.mx),
        y: panStartRef.current.py + (sy - panStartRef.current.my),
      };
      if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
      return;
    }

    const node = getNodeAtPosition(sx, sy);
    setHoveredNode(node?.id || null);
    if (canvasRef.current) canvasRef.current.style.cursor = node ? "pointer" : "grab";
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const node = getNodeAtPosition(sx, sy);
    if (node) {
      dragRef.current = { node, offsetX: 0, offsetY: 0 };
    } else {
      isPanningRef.current = true;
      panStartRef.current = { mx: sx, my: sy, px: panRef.current.x, py: panRef.current.y };
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (dragRef.current.node) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const { x: wx, y: wy } = screenToWorld(sx, sy);
        if (
          Math.abs((dragRef.current.node.x || 0) - wx) < 5 &&
          Math.abs((dragRef.current.node.y || 0) - wy) < 5
        ) {
          handleNodeClick(dragRef.current.node);
        }
      }
    }
    dragRef.current = { node: null, offsetX: 0, offsetY: 0 };
    isPanningRef.current = false;
    panStartRef.current = null;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      const newZoom = Math.max(0.3, Math.min(5, zoomRef.current * factor));
      panRef.current = {
        x: mouseX - (mouseX - panRef.current.x) * (newZoom / zoomRef.current),
        y: mouseY - (mouseY - panRef.current.y) * (newZoom / zoomRef.current),
      };
      zoomRef.current = newZoom;
      setZoomDisplay(Math.round(newZoom * 100));
    };

    canvas.addEventListener("wheel", handleWheelNative, { passive: false });
    return () => {
      canvas.removeEventListener("wheel", handleWheelNative);
    };
  }, [loading, graphData.nodes.length]);

  const handleNodeClick = async (node: GraphNode) => {
    try {
      const details = await api.getNodeDetails(node.id);
      setSelectedNode(details);
    } catch {
      setSelectedNode({ id: node.id, label: node.label, type: node.type });
    }
  };

  const toggleDocument = (id: number) => {
    setSelectedDocIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(p => p !== id);
      }
      return [...prev, id]; // No limit, select as many as desired
    });
  };

  return (
    <div>
      {/* Header and Controls */}
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>
            <span className="gradient-text">Knowledge Graph</span>
          </h1>
          {documents.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-secondary)", fontSize: 13, padding: "6px 14px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: 20 }}>
              Scroll for AI analysis <ArrowDown size={14} className="text-cyan-400" style={{ animation: "float 3s ease-in-out infinite" }} />
            </div>
          )}
        </div>

        {documents.length > 0 && (
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "8px 16px", borderRadius: 8,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "white", cursor: "pointer",
                fontSize: 13, transition: "all 0.2s"
              }}
            >
              Select Sources ({selectedDocIds.length})
              <span style={{ fontSize: 10 }}>▼</span>
            </button>

            {dropdownOpen && (
              <>
                <div
                  style={{ position: "fixed", inset: 0, zIndex: 90 }}
                  onClick={() => setDropdownOpen(false)}
                />
                <div style={{
                  position: "absolute", top: "100%", right: 0, marginTop: 8,
                  background: "rgba(15, 15, 30, 0.95)", backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12,
                  padding: 8, zIndex: 100, width: 280, maxHeight: 320, overflowY: "auto",
                  boxShadow: "0 10px 40px rgba(0,0,0,0.5)"
                }}>
                  <div style={{ padding: "4px 8px 10px", fontSize: 11, color: "var(--text-secondary)", borderBottom: "1px solid rgba(255,255,255,0.05)", marginBottom: 4 }}>
                    Include in graph:
                  </div>
                  {documents.map(doc => (
                    <label key={doc.id} style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "10px 8px",
                      cursor: "pointer", borderRadius: 6, transition: "all 0.2s"
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <input
                        type="checkbox"
                        checked={selectedDocIds.includes(doc.id)}
                        onChange={() => toggleDocument(doc.id)}
                        style={{ accentColor: "#00d2ff", width: 16, height: 16, cursor: "pointer" }}
                      />
                      <span style={{ fontSize: 13, color: selectedDocIds.includes(doc.id) ? "white" : "rgba(255,255,255,0.7)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {doc.title}
                      </span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Main graph canvas ─────────────────────────────────────────────── */}
      <div className="glass-card glow-purple" style={{ padding: 4, position: "relative" }}>
        {loading ? (
          <div style={{ height: CANVAS_CSS_H, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="animate-pulse-glow" style={{ display: "flex", justifyContent: "center", color: "var(--accent-purple)" }}><BrainCircuit size={48} /></div>
          </div>
        ) : graphData.nodes.length === 0 ? (
          <div style={{ height: CANVAS_CSS_H, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, color: "var(--border-color)" }}><Network size={48} /></div>
            <h3 style={{ margin: 0, color: "var(--text-secondary)" }}>No graph data yet</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8 }}>
              Upload some content to build your knowledge graph
            </p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            style={{ borderRadius: 14, display: "block", width: "100%", height: CANVAS_CSS_H, cursor: "grab" }}
            onMouseMove={handleMouseMove}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              setHoveredNode(null);
              dragRef.current = { node: null, offsetX: 0, offsetY: 0 };
              isPanningRef.current = false;
              panStartRef.current = null;
            }}
          />
        )}

        {/* Zoom controls */}
        <div
          style={{
            position: "absolute", top: 12, right: 12,
            display: "flex", alignItems: "center", gap: 8,
            background: "rgba(10, 10, 26, 0.85)", borderRadius: 8,
            padding: "6px 12px", fontSize: 12, color: "var(--text-secondary)",
            backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <button onClick={() => { zoomRef.current = Math.max(0.3, zoomRef.current * 0.8); setZoomDisplay(Math.round(zoomRef.current * 100)); }}
            style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", fontSize: 16, lineHeight: 1, padding: "0 2px" }}>−</button>
          <span style={{ minWidth: 44, textAlign: "center", fontFamily: "monospace" }}>{zoomDisplay}%</span>
          <button onClick={() => { zoomRef.current = Math.min(5, zoomRef.current * 1.25); setZoomDisplay(Math.round(zoomRef.current * 100)); }}
            style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", fontSize: 16, lineHeight: 1, padding: "0 2px" }}>+</button>
          <button onClick={() => { zoomRef.current = 0.8; panRef.current = { x: 0, y: 0 }; setZoomDisplay(80); }}
            style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", fontSize: 11, lineHeight: 1, padding: "0 4px", marginLeft: 4 }}>Reset</button>
        </div>

        {/* Hint */}
        {graphData.nodes.length > 0 && (
          <div style={{
            position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
            background: "rgba(10, 10, 26, 0.7)", borderRadius: 6,
            padding: "4px 12px", fontSize: 11, color: "rgba(255,255,255,0.35)",
            pointerEvents: "none", whiteSpace: "nowrap",
          }}>
            Scroll to zoom · Drag to pan · Zoom to 100% to see relationship labels · Click a node for details
          </div>
        )}

        {/* Legend */}
        {/* <div style={{
          position: "absolute", bottom: 16, left: 16,
          display: "flex", flexWrap: "wrap", gap: 10,
          padding: "8px 14px", background: "rgba(10, 10, 26, 0.85)",
          borderRadius: 8, fontSize: 11, maxWidth: 520,
          backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.07)",
        }}>
          {([
            ["#FFD700", "Hub / Main Subject"],
            ["#4ade80", "Education"],
            ["#fb923c", "Role"],
            ["#c084fc", "Project"],
            ["#7b2ff7", "Skill"],
            ["#38bdf8", "Company"],
            ["#f472b6", "Location"],
            ["#34d399", "Topic"],
            ["#f87171", "Event"],
            ["#64748b", "Entity"],
          ] as [string, string][]).map(([color, label]) => (
            <span key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />
              {label}
            </span>
          ))}
        </div> */}
      </div>

      {/* ── Below‑graph panels ────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 20, marginTop: 20, alignItems: "flex-start" }}>

        {/* Node detail panel — shown only when a node is clicked */}
        {selectedNode && (
          <div className="glass-card" style={{ flex: "0 0 280px", padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{selectedNode.label}</h3>
              <button
                onClick={() => setSelectedNode(null)}
                style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
              ><X size={18} /></button>
            </div>
            <span className={`type-badge ${selectedNode.type === "document" ? "url" : "note"}`}>
              {selectedNode.type}
            </span>

            {selectedNode.related_concepts && (
              <div style={{ marginTop: 14 }}>
                <h4 style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Related Concepts</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {selectedNode.related_concepts.map((c: string, i: number) => (
                    <span key={i} className="concept-tag">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {selectedNode.related_documents && (
              <div style={{ marginTop: 14 }}>
                <h4 style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Related Documents</h4>
                {selectedNode.related_documents.map((d: string, i: number) => (
                  <div key={i} style={{ padding: "6px 10px", background: "var(--bg-secondary)", borderRadius: 8, fontSize: 12, marginBottom: 6 }}>
                    {d}
                  </div>
                ))}
              </div>
            )}

            {selectedNode.related && (
              <div style={{ marginTop: 14 }}>
                <h4 style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Connected To</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {selectedNode.related.map((r: string, i: number) => (
                    <span key={i} className="concept-tag">{r}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Explanation panel */}
        {graphData.nodes.length > 0 && (
          <div className="glass-card" style={{ flex: 1, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <span style={{ display: "flex", color: "var(--accent-cyan)" }}><Bot size={22} /></span>
              <div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>AI Graph Explanation</h3>
                <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
                  Simple breakdown of what this knowledge graph represents
                </p>
              </div>
            </div>

            {explainLoading ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 0" }}>
                <div className="animate-pulse-glow" style={{ display: "flex", color: "var(--accent-cyan)" }}><Sparkles size={28} /></div>
                <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>Analysing your graph…</span>
              </div>
            ) : explanation.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No explanation available.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                {explanation.map((section, si) => (
                  <div
                    key={si}
                    style={{
                      borderRadius: 12,
                      padding: "14px 16px",
                      background: section.color + "12",
                      border: `1px solid ${section.color}30`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <span style={{ display: "flex", alignItems: "center", color: section.color }}>{EXPLANATION_ICONS[si % 8]}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: section.color }}>{section.category}</span>
                    </div>
                    <ul style={{ margin: 0, padding: "0 0 0 16px", listStyle: "disc" }}>
                      {section.points.map((pt, pi) => (
                        <li
                          key={pi}
                          style={{
                            fontSize: 13,
                            lineHeight: 1.6,
                            color: "rgba(255,255,255,0.82)",
                            marginBottom: 4,
                          }}
                        >
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
