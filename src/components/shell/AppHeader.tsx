import React from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { signOut } from "@/lib/auth";

import { getLocale, getDict } from "@/lib/i18n/server";
import { LanguageSwitch } from "@/components/LanguageSwitch";

interface AppHeaderProps {
  userEmail: string;
}

async function handleSignOut() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

export const AppHeader = async ({ userEmail }: AppHeaderProps) => {
  const locale = await getLocale();
  const dict = await getDict(locale);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--color-card)] focus:text-[var(--color-text)] focus:border focus:border-[var(--color-border)] rounded-md font-body text-sm font-medium"
      >
        {dict.header.skipToContent}
      </a>
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center" aria-label={dict.header.logoAriaLabel}>
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="text-xs sm:text-sm text-[var(--color-text-muted)] font-body">
              {userEmail}
            </span>
            <LanguageSwitch currentLocale={locale} />
            <form action={handleSignOut}>
              <button
                type="submit"
                className="min-h-[44px] px-3 py-2 text-xs sm:text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-primary)] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] rounded"
              >
                {dict.header.signOut}
              </button>
            </form>
          </div>
        </div>
      </header>
    </>
  );
};
