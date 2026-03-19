const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
    },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// Content API
export const api = {
  // Content
  uploadContent: async (formData: FormData) => {
    return request("/api/content/upload", { method: "POST", body: formData });
  },
  listContent: async () => {
    return request("/api/content/");
  },
  getContent: async (id: number) => {
    return request(`/api/content/${id}`);
  },
  deleteContent: async (id: number) => {
    return request(`/api/content/${id}`, { method: "DELETE" });
  },

  // Graph
  getGraph: async (limit: number = 100, docIds?: number[]) => {
    let url = `/api/graph?limit=${limit}`;
    if (docIds && docIds.length > 0) url += `&doc_ids=${docIds.join(",")}`;
    return request(url);
  },
  getNodeDetails: async (nodeId: string) => {
    return request(`/api/graph/node/${nodeId}`);
  },
  getGraphStats: async () => {
    return request("/api/graph/stats");
  },
  getGraphExplanation: async (docIds?: number[]) => {
    let url = "/api/graph/explain";
    if (docIds && docIds.length > 0) url += `?doc_ids=${docIds.join(",")}`;
    return request(url);
  },

  // Search
  search: async (query: string, limit: number = 10) => {
    return request(`/api/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  },
  findSimilar: async (docId: number) => {
    return request(`/api/search/similar/${docId}`);
  },

  // System
  health: async () => {
    return request("/api/health");
  },
  stats: async () => {
    return request("/api/stats");
  },
};
