// src/components/ui/Input.tsx
import React, { useId } from 'react';
import clsx from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      id: customId,
      className,
      containerClassName,
      required,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = customId || `input-${generatedId}`;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    // Link both hint and error into aria-describedby
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={clsx('flex flex-col gap-1.5 w-full font-body text-left', containerClassName)}>
        {/* Always visible label */}
        <label
          htmlFor={inputId}
          className="text-xs sm:text-sm font-medium text-[var(--color-text)] flex items-center gap-1 select-none"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[var(--color-alert-text)] font-semibold" aria-hidden="true">
              *
            </span>
          )}
        </label>

        {/* Input Field: min 44px height for touch ergonomics */}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={clsx(
            'w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-sm',
            'bg-[var(--color-card)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70',
            'border transition-colors duration-150 ease-out',
            error
              ? 'border-[var(--color-alert-text)] focus-visible:outline-2 focus-visible:outline-[var(--color-alert-text)]'
              : 'border-[var(--color-border)] hover:border-[var(--color-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]',
            disabled && 'opacity-60 bg-[var(--color-surface)] cursor-not-allowed',
            className
          )}
          {...props}
        />

        {/* Hint text if provided and no error */}
        {hint && !error && (
          <p id={hintId} className="text-xs text-[var(--color-text-muted)] leading-relaxed">
            {hint}
          </p>
        )}

        {/* Error message (AA-safe alert token) */}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-[var(--color-alert-text)] flex items-center gap-1 leading-relaxed"
          >
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
