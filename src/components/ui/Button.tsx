import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '../../utils/format';

type ButtonVariant = 'primary' | 'secondary' | 'light' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export const buttonClasses = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-300 disabled:opacity-50',
    size === 'sm' && 'px-4 py-2 text-xs',
    size === 'md' && 'px-5 py-3 text-sm',
    size === 'lg' && 'px-7 py-4 text-sm',
    variant === 'primary' && 'bg-chocolate-black text-cream hover:bg-chocolate-milk hover:shadow-soft',
    variant === 'secondary' && 'border border-chocolate-black/20 bg-transparent text-chocolate-black hover:border-chocolate-black hover:bg-chocolate-black hover:text-cream',
    variant === 'light' && 'bg-cream text-chocolate-black hover:bg-offwhite hover:shadow-soft',
    variant === 'ghost' && 'text-chocolate-black hover:bg-chocolate-black/5',
    className,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  ),
);

Button.displayName = 'Button';
