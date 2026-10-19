// src/components/ui/Logo.tsx
import React from 'react';
import clsx from 'clsx';

export interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  barsOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const Logo: React.FC<LogoProps> = ({
  barsOnly = false,
  size = 'md',
  label = 'THE PAUSE',
  className,
  ...props
}) => {
  // Proportional sizing based on size prop
  const iconHeight = size === 'sm' ? 20 : size === 'lg' ? 32 : 24;
  const iconWidth = Math.round(iconHeight * 0.7);
  const barWidth = Math.max(3, Math.round(iconHeight * 0.22));
  const radius = Math.round(barWidth / 2);

  return (
    <div
      className={clsx('inline-flex items-center gap-2.5 select-none', className)}
      role="img"
      aria-label={label}
      {...props}
    >
      {/* Two soft vertical bars (the pause symbol) */}
      <svg
        width={iconWidth}
        height={iconHeight}
        viewBox="0 0 16 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Left vertical bar */}
        <rect
          x="2"
          y="2"
          width="4"
          height="20"
          rx={radius}
          fill="var(--color-primary)"
        />
        {/* Right vertical bar */}
        <rect
          x="10"
          y="2"
          width="4"
          height="20"
          rx={radius}
          fill="var(--color-primary)"
        />
      </svg>

      {/* Wordmark in Fraunces serif */}
      {!barsOnly && (
        <span
          className={clsx(
            'font-heading font-semibold tracking-wide text-primary leading-none',
            size === 'sm' && 'text-lg tracking-wider',
            size === 'md' && 'text-xl tracking-wider',
            size === 'lg' && 'text-2xl tracking-widest'
          )}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {label}
        </span>
      )}
    </div>
  );
};
