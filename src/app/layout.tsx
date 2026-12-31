import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SI-AKADEMIK | Sistem Informasi Akademik",
  description: "Direktori dosen dan pengelolaan data akademik.",
};

// Dijalankan sebelum halaman tampil, supaya menu tidak sempat berkedip di dalam iframe.
// ?tinggi=penuh untuk web induk yang menyediakan tempat setinggi isinya; selain itu halaman dosen tampil ringkas.
const TANDAI_DISEMATKAN =
  "if(window.self!==window.top){const d=document.documentElement.dataset;d.disematkan='';" +
  "if(new URLSearchParams(location.search).get('tinggi')!=='penuh')d.ringkas=''}";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: TANDAI_DISEMATKAN }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
