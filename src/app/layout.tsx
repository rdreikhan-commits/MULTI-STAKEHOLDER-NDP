import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIM-NPD UMKM | Platform Kolaborasi Multi-Stakeholder NPD UMKM (UII)",
  description:
    "Platform Digital Kolaborasi Multi-Stakeholder dalam Pengembangan Produk Baru pada UMKM — Disertasi Encep Jianul Hayat (Program Doktor Rekayasa Industri UII)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F5F7FB] text-[#0F172A] antialiased">{children}</body>
    </html>
  );
}
