# 🧠 Digital Memory — Frontend

**Live Demo:** [https://digital-memory-web.vercel.app](https://digital-memory-web.vercel.app)

**Backend Githib:** [https://github.com/AditiAmbasta13/digital-memory-backend](https://github.com/AditiAmbasta13/digital-memory-backend)

**Digital Memory** is a Next.js (App Router) based frontend application that provides a sleek, modern glassmorphism UI for interacting with the Digital Memory backend. It visualizes concepts scraped from your documents or notes into a robust Knowledge Graph.

## 🚀 Quick Start

Ensure you have Node.js installed, then run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the app.

## 🛠️ Tech Stack & Libraries

- **Framework:** [Next.js](https://nextjs.org/) (App Router, TypeScript)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with custom gradient aesthetics.
- **Icons:** [Lucide React](https://lucide.dev/)
- **Data Visualization:** `react-force-graph-2d` for interactive node/edge rendering.
- **Animation:** Micro-interactions mapped via standard CSS transitions & layout mapping.

## 🔗 Environment Setup

To connect to your backend, create a `.env.local` file at the root of this `frontend` directory containing:

```env
# URL for the FastAPI backend API
NEXT_PUBLIC_API_URL=http://localhost:8000
# Name of the app shown in UI
NEXT_PUBLIC_APP_NAME="Digital Memory System"
```

## 🏗️ Architecture

```mermaid
graph TD;
    UI[Dashboard & UI] --> Layout[Sidebar / Global Layout];
    UI --> GraphView[Interactive Knowledge Graph];
    UI --> Upload[Drag & Drop Uploader];
    
    GraphView --> API[api.ts Wrapper];
    Upload --> API;
    
    API -.-> Backend((FastAPI Backend));
```

## 🌐 Endpoints Used
The frontend expects a few core routes from the backend:
- `POST /api/content/upload` — Ingests PDFs, URLs, or Texts.
- `GET /api/graph` — Fetches current nodes and semantic links.
- `GET /api/search` — Runs natural language queries to ChromaDB.
- `GET /api/content/files/{id}` — Streams stored PDFs back to the UI.

For more details on the complete system pipeline, see the backend repository.
