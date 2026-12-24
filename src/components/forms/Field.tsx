import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../utils/format';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(({ label, error, id, className, ...props }, ref) => {
  const inputId = id ?? props.name;
  return (
    <label htmlFor={inputId} className="block space-y-2 text-sm font-semibold">
      <span>{label}</span>
      <input
        ref={ref}
        id={inputId}
        className={cn('field font-normal', error && 'field-error', className)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${inputId}-error`} className="block text-xs font-medium text-red-700">
          {error}
        </span>
      )}
    </label>
  );
});

Field.displayName = 'Field';
