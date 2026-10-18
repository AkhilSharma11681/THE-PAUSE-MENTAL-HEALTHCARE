// src/components/ui/Navbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Logo } from './Logo';

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  currentLang?: 'en' | 'hi';
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang = 'en',
  className,
  ...props
}) => {
  const isHindi = currentLang === 'hi';

  return (
    <header
      className={clsx(
        'w-full bg-[var(--color-card)]/90 backdrop-blur-sm border-b border-[var(--color-border)] sticky top-0 z-40',
        className
      )}
      {...props}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href={isHindi ? '/hi' : '/'}
          className="min-h-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-md transition-opacity hover:opacity-90"
          aria-label={isHindi ? 'THE PAUSE होमपेज' : 'THE PAUSE homepage'}
        >
          <Logo size="md" />
        </Link>

        {/* Language switch */}
        <nav aria-label={isHindi ? 'भाषा चयन' : 'Language selection'}>
          {isHindi ? (
            <Link
              href="/"
              lang="en"
              hrefLang="en"
              className="min-h-[44px] min-w-[44px] px-3.5 py-2 inline-flex items-center justify-center font-body text-sm font-medium text-[var(--color-primary)] border border-[var(--color-border)] rounded-md hover:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 transition-colors"
            >
              English
            </Link>
          ) : (
            <Link
              href="/hi"
              lang="hi"
              hrefLang="hi"
              className="min-h-[44px] min-w-[44px] px-3.5 py-2 inline-flex items-center justify-center font-devanagari text-sm font-medium text-[var(--color-primary)] border border-[var(--color-border)] rounded-md hover:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 transition-colors"
            >
              हिन्दी
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

