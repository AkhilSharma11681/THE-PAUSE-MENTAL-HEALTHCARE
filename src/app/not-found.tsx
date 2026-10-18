import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not Found — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-16"
    >
      <div className="max-w-md w-full text-center flex flex-col items-center gap-4">
        <h1 className="font-heading text-3xl sm:text-4xl text-[var(--color-primary)] font-semibold">
          404
        </h1>
        <p className="text-base text-[var(--color-text)]">
          This page could not be found.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-medium bg-[var(--color-primary)] text-[var(--color-card)] hover:bg-[#253B30] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] select-none"
          >
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
