// src/components/ui/CrisisBar.tsx
import React, { Suspense } from 'react';
import clsx from 'clsx';
import { en } from '@/lib/i18n/en';
import { hi } from '@/lib/i18n/hi';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import { getLocale, getDict } from '@/lib/i18n/server';
import { TELE_MANAS_NUMBER, EMERGENCY_NUMBER } from '@/lib/helplines';

export interface CrisisBarViewProps extends React.HTMLAttributes<HTMLElement> {
  dict: Dictionary;
  locale?: Locale;
  className?: string;
}

export function CrisisBarView({ dict, locale, className, ...props }: CrisisBarViewProps) {
  const s = dict.shell.crisisBar;

  return (
    <aside
      className={clsx(
        'w-full bg-[#243A2F] text-[#F5EFE4] text-xs sm:text-sm py-1 px-3 sm:px-4 border-b border-[#3A5345]',
        'flex items-center justify-center text-center font-body z-50 relative',
        className
      )}
      role="region"
      aria-label={s.ariaLabel}
      lang={locale}
      {...props}
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-center text-center text-[#E8DEC8] leading-tight sm:leading-normal">
        {/* Row 1 */}
        <div className="flex items-center justify-center">
          <span className="sm:hidden">{s.distressPromptMobile}</span>
          <span className="hidden sm:inline">{s.distressPromptDesktop}</span>
          <a
            href={`tel:${TELE_MANAS_NUMBER}`}
            className="underline font-semibold text-[#FFFDF8] hover:text-[#E2D7C3] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-[#FFFDF8] focus-visible:outline-offset-2 rounded-xs transition-colors"
          >
            {s.teleManasName}{TELE_MANAS_NUMBER}
          </a>
          <span className="sm:hidden">{s.freePrefix}24x7{s.freeSuffixMobile}</span>
          <span className="hidden sm:inline">{s.freePrefix}24x7{s.freeSuffixDesktop}</span>
        </div>

        {/* Separator on desktop */}
        <span className="hidden sm:inline mx-1.5 text-[#7E9C88]" aria-hidden="true">
          •
        </span>

        {/* Row 2 */}
        <div className="flex items-center justify-center">
          <span className="sm:hidden">{s.dangerPromptMobile}</span>
          <span className="hidden sm:inline">{s.dangerPromptDesktop}</span>
          <a
            href={`tel:${EMERGENCY_NUMBER}`}
            className="underline font-semibold text-[#FFFDF8] hover:text-[#E2D7C3] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-[#FFFDF8] focus-visible:outline-offset-2 rounded-xs transition-colors"
          >
            {EMERGENCY_NUMBER}<span className="hidden sm:inline">.</span>
          </a>
        </div>
      </div>
    </aside>
  );
}

interface CrisisBarFromCookieProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
}

async function CrisisBarFromCookie({ className, ...props }: CrisisBarFromCookieProps) {
  const locale = await getLocale();
  const dict = await getDict(locale);
  return <CrisisBarView dict={dict} locale={locale} className={className} {...props} />;
}

export interface CrisisBarProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
  lang?: Locale;
}

export function CrisisBar({ lang, className, ...props }: CrisisBarProps) {
  if (lang) {
    const dict = lang === 'hi' ? hi : en;
    return <CrisisBarView dict={dict} locale={lang} className={className} {...props} />;
  }

  return (
    <Suspense fallback={<CrisisBarView dict={en} locale="en" className={className} {...props} />}>
      <CrisisBarFromCookie className={className} {...props} />
    </Suspense>
  );
}

