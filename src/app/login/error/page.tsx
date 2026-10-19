import type { Metadata } from "next";
import Link from "next/link";

import { getLocale, getDict } from "@/lib/i18n/server";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export const metadata: Metadata = {
  title: "Link error — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function LoginErrorPage() {
  const locale = await getLocale();
  const dict = await getDict(locale);

  return (
    <main
      id="main-content"
      lang={locale}
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12"
    >
      <div className="w-full max-w-md flex flex-col gap-4">
        <div className="flex justify-end">
          <LanguageSwitch currentLocale={locale} />
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
          {dict.loginError.heading}
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-alert-text)] leading-relaxed">
          {dict.loginError.alert}
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-medium bg-[var(--color-primary)] text-[var(--color-card)] hover:bg-[#253B30] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] select-none"
          >
            {dict.loginError.requestLink}
          </Link>
        </div>
      </div>
    </main>
  );
}
