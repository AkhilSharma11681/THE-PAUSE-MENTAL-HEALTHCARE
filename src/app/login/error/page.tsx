import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Link error — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginErrorPage() {
  return (
    <main
      id="main-content"
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12"
    >
      <div className="w-full max-w-md flex flex-col gap-4">
        <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
          Sign in
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-alert-text)] leading-relaxed">
          That link did not work. Please request a new one.
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-medium bg-[var(--color-primary)] text-[var(--color-card)] hover:bg-[#253B30] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] select-none"
          >
            Request a new link
          </Link>
        </div>
      </div>
    </main>
  );
}
