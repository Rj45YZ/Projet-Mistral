import { cn } from '../../utils/format';

interface LogoProps {
  light?: boolean;
  className?: string;
}

export const Logo = ({ light = false, className }: LogoProps) => (
  <span className={cn('inline-flex items-center gap-3', className)}>
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
      <circle cx="20" cy="20" r="13" fill="none" stroke={light ? '#F6EBDD' : '#29150F'} strokeWidth="7" />
      <circle cx="20" cy="20" r="13" fill="none" stroke="#C78B50" strokeWidth="2" strokeDasharray="3 5" />
    </svg>
    <span className={cn('font-display text-xl font-semibold tracking-[-0.03em]', light ? 'text-cream' : 'text-chocolate-black')}>
      RONDE NOIRE
    </span>
  </span>
);
