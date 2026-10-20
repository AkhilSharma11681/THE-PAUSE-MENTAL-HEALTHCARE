"use client";

import React, { useTransition } from "react";
import { setLocale } from "@/lib/i18n/actions";
import type { Locale } from "@/lib/i18n/types";
import { HINDI_PORTAL_ENABLED } from "@/lib/i18n/config";

interface LanguageSwitchProps {
  currentLocale: Locale;
  className?: string;
}

export function LanguageSwitch({ currentLocale, className }: LanguageSwitchProps) {
  const [isPending, startTransition] = useTransition();

  if (!HINDI_PORTAL_ENABLED) {
    return null;
  }

  const otherLocale: Locale = currentLocale === "hi" ? "en" : "hi";
  const label = currentLocale === "hi" ? "English" : "हिन्दी";
  const labelLang = currentLocale === "hi" ? "en" : "hi";

  const handleAction = () => {
    startTransition(async () => {
      await setLocale(otherLocale);
    });
  };

  return (
    <form action={handleAction} className={`inline-flex ${className ?? ""}`.trim()}>
      <button
        type="submit"
        disabled={isPending}
        className="min-h-[44px] min-w-[44px] px-3.5 py-2 inline-flex items-center justify-center font-body text-sm font-medium text-[var(--color-primary)] border border-[var(--color-border)] rounded-md hover:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 transition-colors cursor-pointer select-none disabled:opacity-60"
      >
        <span lang={labelLang}>{label}</span>
      </button>
    </form>
  );
}
