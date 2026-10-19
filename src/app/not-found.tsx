import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { en } from "@/lib/i18n/en";
import { getLocale, getDict } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: en.shell.notFound.title,
  robots: {
    index: false,
    follow: false,
  },
};

function NotFoundFallback() {
  return (
    <main
      id="main-content"
      lang="en"
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-16"
    >
      <div className="max-w-md w-full text-center flex flex-col items-center gap-4">
        <h1 className="font-heading text-3xl sm:text-4xl text-[var(--color-primary)] font-semibold">
          {en.shell.notFound.heading}
        </h1>
        <p className="text-base text-[var(--color-text)]">
          {en.shell.notFound.message}
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-medium bg-[var(--color-primary)] text-[var(--color-card)] hover:bg-[#253B30] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] select-none"
          >
            {en.shell.notFound.returnHome}
          </Link>
        </div>
      </div>
    </main>
  );
}

async function NotFoundContent() {
  const locale = await getLocale();
  const dict = await getDict(locale);

  return (
    <main
      id="main-content"
      lang={locale}
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-16"
    >
      <div className="max-w-md w-full text-center flex flex-col items-center gap-4">
        <h1 className="font-heading text-3xl sm:text-4xl text-[var(--color-primary)] font-semibold">
          {dict.shell.notFound.heading}
        </h1>
        <p className="text-base text-[var(--color-text)]">
          {dict.shell.notFound.message}
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-medium bg-[var(--color-primary)] text-[var(--color-card)] hover:bg-[#253B30] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] select-none"
          >
            {dict.shell.notFound.returnHome}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function NotFound() {
  return (
    <Suspense fallback={<NotFoundFallback />}>
      <NotFoundContent />
    </Suspense>
  );
}

