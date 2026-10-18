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
        'w-full bg-[#243A2F] text-[#F5EFE4] text-xs sm:text-sm py-1 px-3 sm:px-4 border-b border-[#3A5345]',
        'flex items-center justify-center text-center font-body z-50 relative',
        className
      )}
      role="region"
      aria-label="Emergency and crisis assistance"
      {...props}
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-center text-center text-[#E8DEC8] leading-tight sm:leading-normal">
        {/* Row 1 */}
        <div className="flex items-center justify-center">
          <span className="sm:hidden">Distress? Call{' '}</span>
          <span className="hidden sm:inline">If you are in distress, call{' '}</span>
          <a
            href="tel:14416"
            className="underline font-semibold text-[#FFFDF8] hover:text-[#E2D7C3] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-[#FFFDF8] focus-visible:outline-offset-2 rounded-xs transition-colors"
          >
            Tele-MANAS 14416
          </a>
          <span className="sm:hidden"> (free, 24x7)</span>
          <span className="hidden sm:inline"> (free, 24x7).</span>
        </div>

        {/* Separator on desktop */}
        <span className="hidden sm:inline mx-1.5 text-[#7E9C88]" aria-hidden="true">
          •
        </span>

        {/* Row 2 */}
        <div className="flex items-center justify-center">
          <span className="sm:hidden">Immediate danger? Call{' '}</span>
          <span className="hidden sm:inline">In immediate danger, call{' '}</span>
          <a
            href="tel:112"
            className="underline font-semibold text-[#FFFDF8] hover:text-[#E2D7C3] min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-[#FFFDF8] focus-visible:outline-offset-2 rounded-xs transition-colors"
          >
            112
          </a>
          <span className="hidden sm:inline">.</span>
        </div>
      </div>
    </aside>
  );
};
