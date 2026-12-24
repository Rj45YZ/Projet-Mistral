import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export const QuantitySelector = ({ value, onChange, min = 1, max = 99, label = 'Quantité' }: QuantitySelectorProps) => (
  <div className="inline-flex items-center rounded-full border border-chocolate-black/15 bg-offwhite p-1" aria-label={label}>
    <button
      type="button"
      className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-beige disabled:opacity-40"
      onClick={() => onChange(Math.max(min, value - 1))}
      disabled={value <= min}
      aria-label="Diminuer la quantité"
    >
      <Minus className="h-4 w-4" aria-hidden="true" />
    </button>
    <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">
      {value}
    </span>
    <button
      type="button"
      className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-beige disabled:opacity-40"
      onClick={() => onChange(Math.min(max, value + 1))}
      disabled={value >= max}
      aria-label="Augmenter la quantité"
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
);
