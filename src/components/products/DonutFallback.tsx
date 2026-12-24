import { cn } from '../../utils/format';
import type { DonutCanvasProps } from './Donut3D';

const palettes: Record<DonutCanvasProps['variant'], { dough: string; icing: string; topping: string }> = {
  'choco-classic': { dough: '#D7A06B', icing: '#351A13', topping: '#160A07' },
  'double-chocolate': { dough: '#5A3226', icing: '#24100C', topping: '#100705' },
  'caramel-crunch': { dough: '#D7A06B', icing: '#C78B50', topping: '#6B3828' },
  'white-choco': { dough: '#E4BE8E', icing: '#FFF0D2', topping: '#6B3828' },
  'noir-intense': { dough: '#4A271D', icing: '#1B0D09', topping: '#C78B50' },
  pralinoise: { dough: '#C98E5A', icing: '#8A4B32', topping: '#E8D4B8' },
  'hazelnut-crunch': { dough: '#D7A06B', icing: '#6B3828', topping: '#3B2118' },
  'cookie-cacao': { dough: '#D7A06B', icing: '#29150F', topping: '#E8D4B8' },
};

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

type DonutFallbackProps = Pick<DonutCanvasProps, 'variant' | 'className' | 'label'>;

export const DonutFallback = ({ variant, className, label = 'Donut au chocolat' }: DonutFallbackProps) => {
  const palette = palettes[variant];

  return (
    <div
      className={cn('relative flex h-full w-full items-center justify-center', className)}
      role="img"
      aria-label={`${label} — aperçu 2D, WebGL indisponible`}
      data-testid="donut-fallback"
    >
      <svg viewBox="0 0 200 200" className="h-4/5 w-4/5" aria-hidden="true">
        <circle cx="100" cy="100" r="58" fill="none" stroke={palette.dough} strokeWidth="58" />
        <circle cx="100" cy="100" r="58" fill="none" stroke={palette.icing} strokeWidth="40" />
        {toppings.map(([cx, cy], index) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={index % 3 === 0 ? 5 : 3.5} fill={palette.topping} />
        ))}
      </svg>
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-cream/85 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-chocolate-black/60">
        Aperçu 2D
      </span>
    </div>
  );
};
