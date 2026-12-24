import { getPremiumFlavor } from '../../data/premium';
import type { PremiumVariant } from '../../data/premium';
import { cn } from '../../utils/format';

interface PremiumDonutFallbackProps {
  variant: PremiumVariant;
  className?: string;
  label?: string;
}

const toppings = [
  [62, 62],
  [100, 48],
  [138, 62],
  [52, 100],
  [148, 100],
  [62, 138],
  [100, 152],
  [138, 138],
] as const;

export const PremiumDonutFallback = ({ variant, className, label = 'Donut premium' }: PremiumDonutFallbackProps) => {
  const flavor = getPremiumFlavor(variant);

  return (
    <div
      className={cn('relative flex h-full w-full items-center justify-center', className)}
      role="img"
      aria-label={`${label} — aperçu 2D, WebGL indisponible`}
      data-testid="premium-donut-fallback"
    >
      <svg viewBox="0 0 200 200" className="h-4/5 w-4/5" aria-hidden="true">
        <circle cx="100" cy="100" r="58" fill="none" stroke={flavor.dough} strokeWidth="58" />
        <circle cx="100" cy="100" r="58" fill="none" stroke={flavor.icing} strokeWidth="40" />
        {toppings.map(([cx, cy], index) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={index % 3 === 0 ? 5 : 3.5} fill={flavor.accent} />
        ))}
      </svg>
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-cream/85 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-chocolate-black/60">
        Aperçu 2D
      </span>
    </div>
  );
};
