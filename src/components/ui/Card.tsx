// src/components/ui/Card.tsx
import React from 'react';
import clsx from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType;
}

export const Card: React.FC<CardProps> = ({
  as: Component = 'div',
  className,
  children,
  ...props
}) => {
  return (
    <Component
      className={clsx(
        'bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg p-5 sm:p-6',
        'shadow-[var(--shadow-sm)] text-[var(--color-text)] transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div className={clsx('flex flex-col gap-1.5 mb-4', className)} {...props}>
      {children}
    </div>
  );
};

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <h3
      className={clsx(
        'font-heading font-semibold text-lg sm:text-xl text-[var(--color-primary)] tracking-tight',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
};

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <p
      className={clsx('text-sm text-[var(--color-text-muted)] leading-relaxed', className)}
      {...props}
    >
      {children}
    </p>
  );
};

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div className={clsx('text-sm leading-relaxed', className)} {...props}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={clsx('mt-5 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3', className)}
      {...props}
    >
      {children}
    </div>
  );
};
