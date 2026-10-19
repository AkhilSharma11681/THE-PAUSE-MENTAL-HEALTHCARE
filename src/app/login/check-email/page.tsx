import type { Metadata } from "next";

import { getLocale, getDict } from "@/lib/i18n/server";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export const metadata: Metadata = {
  title: "Check your email — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function CheckEmailPage() {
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
          {dict.checkEmail.heading}
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text)] leading-relaxed">
          {dict.checkEmail.body}
        </p>
      </div>
    </main>
  );
}
