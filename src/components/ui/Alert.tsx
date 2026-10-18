// src/components/ui/Alert.tsx
import React from 'react';
import clsx from 'clsx';

export type AlertVariant = 'info' | 'success' | 'warning' | 'crisis';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
}

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  className,
  ...props
}) => {
  // Styles enforce AA contrast rules: text uses --color-text, --color-text-muted, or --color-alert-text
  const variantStyles = {
    info: {
      container: 'bg-[var(--color-surface)] border-[var(--color-border)]',
      iconColor: 'text-[var(--color-primary)]',
      titleColor: 'text-[var(--color-primary)]',
      textColor: 'text-[var(--color-text-muted)]',
    },
    success: {
      container: 'bg-[#EBF2ED] border-[#C9DEC2]',
      iconColor: 'text-[var(--color-primary)]',
      titleColor: 'text-[var(--color-primary)]',
      textColor: 'text-[var(--color-text-muted)]',
    },
    warning: {
      container: 'bg-[#FAF3EA] border-[#E8DEC8]',
      iconColor: 'text-[var(--color-alert-text)]',
      titleColor: 'text-[var(--color-alert-text)]',
      textColor: 'text-[var(--color-text-muted)]',
    },
    crisis: {
      container: 'bg-[#F9ECE7] border-[#E8C2B5]',
      iconColor: 'text-[var(--color-alert-text)]',
      titleColor: 'text-[var(--color-alert-text)]',
      textColor: 'text-[var(--color-alert-text)]',
    },
  };

  const style = variantStyles[variant];

  return (
    <div
      role={variant === 'crisis' || variant === 'warning' ? 'alert' : 'status'}
      className={clsx(
        'flex items-start gap-3.5 p-4 rounded-lg border text-sm font-body leading-relaxed',
        style.container,
        className
      )}
      {...props}
    >
      {/* Icon: clean, accessible SVGs (NO emoji) */}
      <span className={clsx('shrink-0 mt-0.5', style.iconColor)} aria-hidden="true">
        {variant === 'info' && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        )}
        {variant === 'success' && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        )}
        {variant === 'warning' && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        )}
        {variant === 'crisis' && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        )}
      </span>

      {/* Text content */}
      <div className="flex flex-col gap-1 w-full">
        {title && (
          <h4 className={clsx('font-heading font-semibold text-sm tracking-tight', style.titleColor)}>
            {title}
          </h4>
        )}
        <div className={clsx('text-xs sm:text-sm', style.textColor)}>{children}</div>
      </div>
    </div>
  );
};
