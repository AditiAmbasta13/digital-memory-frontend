import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "Digital Memory System",
  description: "AI-powered knowledge management — save, understand, and connect your knowledge.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div style={{ display: "flex", minHeight: "100vh", position: "relative", zIndex: 1 }}>
          <Sidebar />
          <main style={{ flex: 1, marginLeft: 260, padding: "32px 40px", maxWidth: "calc(100vw - 260px)" }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
