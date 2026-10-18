// src/components/ui/Footer.tsx
import React from 'react';
import clsx from 'clsx';
import { Logo } from './Logo';

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  currentLang?: 'en' | 'hi';
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({
  currentLang = 'en',
  className,
  ...props
}) => {
  const isHindi = currentLang === 'hi';

  return (
    <footer
      className={clsx(
        'w-full bg-[var(--color-surface)] border-t border-[var(--color-border)] py-12 px-4 sm:px-6 font-body text-[var(--color-text-muted)]',
        className
      )}
      role="contentinfo"
      {...props}
    >
      <div className="max-w-4xl mx-auto space-y-6 text-left">
        <div>
          <Logo size="md" />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--color-text)]">
            {isHindi
              ? 'THE PAUSE कोई इमरजेंसी सेवा नहीं है।'
              : 'THE PAUSE is not an emergency service.'}
          </p>
          <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
            {isHindi ? (
              <>
                अगर आप बहुत परेशान हैं, तो Tele-MANAS{' '}
                <a
                  href="tel:14416"
                  className="underline font-semibold text-[var(--color-primary)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-xs"
                >
                  14416
                </a>{' '}
                पर कॉल करें (फ़्री, 24x7)। तुरंत ख़तरा हो तो{' '}
                <a
                  href="tel:112"
                  className="underline font-semibold text-[var(--color-primary)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-xs"
                >
                  112।
                </a>
              </>
            ) : (
              <>
                If you are in distress, call Tele-MANAS{' '}
                <a
                  href="tel:14416"
                  className="underline font-semibold text-[var(--color-primary)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-xs"
                >
                  14416
                </a>{' '}
                (free, 24x7). In immediate danger, call{' '}
                <a
                  href="tel:112"
                  className="underline font-semibold text-[var(--color-primary)] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-xs"
                >
                  112.
                </a>
              </>
            )}
          </p>
        </div>

        <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
          {isHindi ? 'द्वारका क्लिनिक' : 'Dwarka clinic'}: [Clinic address to be added] · [Clinic phone to be added] · [Clinic hours to be added]
        </p>

        <div className="pt-4 border-t border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
          <p>© THE PAUSE</p>
        </div>
      </div>
    </footer>
  );
};


