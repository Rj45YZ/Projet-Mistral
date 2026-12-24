import { lazy, Suspense } from 'react';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import type { DonutCanvasProps } from './Donut3D';
import { DonutErrorBoundary } from './DonutErrorBoundary';
import { DonutFallback } from './DonutFallback';

const DonutCanvas = lazy(() => import('./Donut3D').then((module) => ({ default: module.DonutCanvas })));

export const LazyDonutCanvas = (props: DonutCanvasProps) => {
  const webglAvailable = useWebGLSupport();
  const fallback = <DonutFallback variant={props.variant} className={props.className} label={props.label} />;

  if (!webglAvailable) return fallback;

  return (
    <DonutErrorBoundary key={props.variant} fallback={fallback}>
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center" role="status">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-chocolate-black/15 border-t-chocolate-black" />
            <span className="sr-only">Chargement du donut 3D</span>
          </div>
        }
      >
        <DonutCanvas {...props} />
      </Suspense>
    </DonutErrorBoundary>
  );
};
