import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Newsora",
  description: "Bilingual Editorial News Platform",
};

export default function RootGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
