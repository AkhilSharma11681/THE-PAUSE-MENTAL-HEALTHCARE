// src/components/ui/Button.tsx
import React from 'react';
import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'secondary' | 'subtle';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText = 'Please wait...',
      disabled,
      className,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    // Minimum 44px touch target enforced via min-height and padding
    const sizeClasses = {
      sm: 'min-h-[44px] px-5 py-2 text-xs',
      md: 'min-h-[44px] px-5 py-2.5 text-sm',
      lg: 'min-h-[48px] px-6 py-3 text-base',
    };

    const variantClasses = {
      primary:
        'bg-[var(--color-primary)] text-[var(--color-card)] border border-[var(--color-primary)] hover:bg-[#253B30] active:bg-[#1D2E26]',
      secondary:
        'bg-transparent text-[var(--color-primary)] border border-[var(--color-primary)] hover:bg-[var(--color-surface)] active:bg-[#E2D7C3]',
      subtle:
        'bg-transparent text-[var(--color-text)] border border-transparent hover:bg-[var(--color-surface)] active:bg-[#E2D7C3]',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading}
        className={clsx(
          'inline-flex items-center justify-center font-body font-medium rounded-md select-none',
          'transition-colors duration-150 ease-out cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2',
          sizeClasses[size],
          variantClasses[variant],
          isDisabled && 'opacity-60 cursor-not-allowed pointer-events-none',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2">
            <svg
              className="animate-spin h-4 w-4 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>{loadingText}</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
