import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader, Noto_Sans_Bengali } from "next/font/google";
import { ToastProvider } from "@/components/admin/ui/ToastProvider";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Newsora Editorial CMS",
    template: "%s | Newsora CMS",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} ${notoBengali.variable} h-full`}
    >
      <body className="min-h-full bg-surface text-ink">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
