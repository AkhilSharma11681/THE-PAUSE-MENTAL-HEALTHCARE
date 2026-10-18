import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Check your email — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckEmailPage() {
  return (
    <main
      id="main-content"
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12"
    >
      <div className="w-full max-w-md flex flex-col gap-4">
        <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
          Sign in
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text)] leading-relaxed">
          If that address can receive a link, it is on its way. The link works for 15 minutes.
        </p>
      </div>
    </main>
  );
}
