// src/components/ui/Navbar.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Logo } from './Logo';
import { Button } from './Button';

export interface NavItem {
  label: string;
  href: string;
}

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  items?: NavItem[];
}

const defaultNavItems: NavItem[] = [
  { label: 'Care & Services', href: '/services' },
  { label: 'Dwarka Clinic', href: '/clinic' },
  { label: 'Assessments', href: '/assessments' },
  { label: 'Careers', href: '/careers' },
];

export const Navbar: React.FC<NavbarProps> = ({
  items = defaultNavItems,
  className,
  ...props
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header
      className={clsx(
        'w-full bg-[var(--color-card)]/90 backdrop-blur-sm border-b border-[var(--color-border)] sticky top-0 z-40',
        className
      )}
      {...props}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href="/"
          className="focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-md transition-opacity hover:opacity-90"
        >
          <Logo size="md" />
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-6 font-body text-sm font-medium text-[var(--color-text)]"
          aria-label="Main Navigation"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors py-2 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-md"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Action Button */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/booking">
            <Button variant="primary" size="sm">
              Book a Session
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Toggle Button: Min 44x44px touch target */}
        <div className="md:hidden flex items-center">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md text-[var(--color-text)] hover:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-card)] px-4 py-4 space-y-3 font-body">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block min-h-[44px] flex items-center px-3 rounded-md text-base font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[var(--color-border)]">
            <Link href="/booking" onClick={() => setIsMobileMenuOpen(false)} className="w-full block">
              <Button variant="primary" size="md" className="w-full">
                Book a Session
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
