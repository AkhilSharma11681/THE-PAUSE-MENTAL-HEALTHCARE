import type { Metadata } from "next";
import { Fraunces, Inter, Noto_Sans_Devanagari } from "next/font/google";
import { CrisisBar } from "@/components/ui/CrisisBar";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-noto-devanagari",
});

export const metadata: Metadata = {
  title: "THE PAUSE — Mental Healthcare Platform",
  description:
    "THE PAUSE is a mental healthcare platform connecting individuals in India with qualified clinicians for therapy, assessments, and ongoing support.",
  metadataBase: new URL(
    process.env.AUTH_URL ?? "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${inter.variable} ${notoSansDevanagari.variable}`}
    >
      <body className="min-h-screen flex flex-col font-body bg-[var(--color-background)] text-[var(--color-text)]">
        <CrisisBar />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
