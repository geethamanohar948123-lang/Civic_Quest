import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "CivicQuest | Civic Issue Resolution & Institutional Accountability",
  description: "Platform with mutual anonymity, nearest-NGO routing, NGO-verified Municipal inbox, and dual-stage Higher-Up escalations.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#060B16",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans overflow-x-hidden antialiased">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
          <footer className="border-t border-slate-200 dark:border-slate-900 py-6 px-4 text-center text-xs text-slate-500">
            CivicQuest &bull; Team INOVEXA &bull; Mutual Anonymity &bull; Dual-Stage SLA Escalations
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
