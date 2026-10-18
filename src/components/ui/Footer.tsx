// src/components/ui/Footer.tsx
import React from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Logo } from './Logo';

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ className, ...props }) => {
  return (
    <footer
      className={clsx(
        'w-full bg-[var(--color-surface)] border-t border-[var(--color-border)] py-12 px-4 sm:px-6 font-body text-[var(--color-text-muted)]',
        className
      )}
      role="contentinfo"
      {...props}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top section: Brand and disclaimer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 md:col-span-1">
            <Logo size="md" />
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-text-muted)]">
              Mental healthcare grounded in safety, clinical dignity, and quiet clarity.
              Clinic located in Dwarka, New Delhi, serving online across India.
            </p>
          </div>

          <div className="space-y-2 md:col-span-1">
            <h4 className="font-heading font-semibold text-sm text-[var(--color-primary)]">
              Dwarka Physical Clinic
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed">
              [Clinic address to be added]
              <br />
              In-person therapy sessions by appointment only.
              <br />
              Hours: [Clinic hours to be added]
              <br />
              Contact: [Clinic contact to be added]
            </p>
          </div>

          <div className="space-y-2 md:col-span-1">
            <h4 className="font-heading font-semibold text-sm text-[var(--color-primary)]">
              Important Notice
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed font-medium text-[var(--color-text)]">
              THE PAUSE is not an emergency service.
            </p>
            <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
              If you or someone you know is in immediate danger or experiencing a crisis, please call Tele-MANAS at{' '}
              <a href="tel:14416" className="underline font-semibold text-[var(--color-primary)]">
                14416
              </a>{' '}
              or emergency services at{' '}
              <a href="tel:112" className="underline font-semibold text-[var(--color-primary)]">
                112
              </a>
              .
            </p>
          </div>
        </div>

        {/* Bottom bar: Legal, copyright, plain links */}
        <div className="pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2026 THE PAUSE Mental Healthcare. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="hover:text-[var(--color-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] rounded-xs"
            >
              Privacy & Ethics
            </Link>
            <Link
              href="/terms"
              className="hover:text-[var(--color-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] rounded-xs"
            >
              Terms of Care
            </Link>
            <Link
              href="/contact"
              className="hover:text-[var(--color-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] rounded-xs"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
