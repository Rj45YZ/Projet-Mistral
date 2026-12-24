import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../animations/gsap';
import { cn } from '../../utils/format';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export const SplitText = ({ text, className, delay = 0 }: SplitTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.split-letter',
        { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.85, delay, stagger: 0.035, ease: 'power4.out' },
      );
    }, ref);
    return () => context.revert();
  }, [delay, text]);

  const words = text.split(' ');

  return (
    <span ref={ref} className={cn('inline-block', className)} aria-label={text}>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={`${word}-${wordIndex}`} className="inline-block whitespace-nowrap">
            {word.split('').map((letter, letterIndex) => (
              <span key={`${letter}-${letterIndex}`} className="inline-block overflow-hidden align-bottom">
                <span className="split-letter inline-block">{letter}</span>
              </span>
            ))}
            {wordIndex < words.length - 1 ? '\u00A0' : null}
          </span>
        ))}
      </span>
    </span>
  );
};
