import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AXON - Student Engagement Monitor",
  description: "Dashboard pemantauan engagement siswa real-time",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-slate-950 antialiased">{children}</body>
    </html>
  );
}