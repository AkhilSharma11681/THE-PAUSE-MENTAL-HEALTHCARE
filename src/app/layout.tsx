import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
