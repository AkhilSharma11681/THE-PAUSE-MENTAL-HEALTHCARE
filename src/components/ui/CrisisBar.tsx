// src/components/ui/CrisisBar.tsx
import React from 'react';
import clsx from 'clsx';

export interface CrisisBarProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
}

export const CrisisBar: React.FC<CrisisBarProps> = ({ className, ...props }) => {
  return (
    <aside
      className={clsx(
        'w-full bg-[#243A2F] text-[#F5EFE4] text-xs sm:text-sm py-2 px-4 border-b border-[#3A5345]',
        'flex items-center justify-center text-center font-body z-50 relative',
        className
      )}
      role="region"
      aria-label="Emergency and crisis assistance"
      {...props}
    >
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span className="font-medium text-[#E8DEC8]">
          If you are in distress, call{' '}
          <a
            href="tel:14416"
            className="underline font-semibold text-[#FFFDF8] hover:text-[#E2D7C3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8] focus-visible:ring-offset-1 focus-visible:ring-offset-[#243A2F] rounded-xs transition-colors"
            aria-label="Call Tele-MANAS toll-free helpline at 14416"
          >
            Tele-MANAS 14416
          </a>{' '}
          (free, 24x7).
        </span>
        <span className="hidden sm:inline text-[#7E9C88]" aria-hidden="true">
          •
        </span>
        <span className="text-[#E8DEC8]">
          In immediate danger, call{' '}
          <a
            href="tel:112"
            className="underline font-semibold text-[#FFFDF8] hover:text-[#E2D7C3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF8] focus-visible:ring-offset-1 focus-visible:ring-offset-[#243A2F] rounded-xs transition-colors"
            aria-label="Call National Emergency Number 112"
          >
            112
          </a>
          .
        </span>
      </div>
    </aside>
  );
};
