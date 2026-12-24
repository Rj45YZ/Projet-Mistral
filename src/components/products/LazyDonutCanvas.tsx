import { lazy, Suspense } from 'react';
import type { DonutCanvasProps } from './Donut3D';

const DonutCanvas = lazy(() => import('./Donut3D').then((module) => ({ default: module.DonutCanvas })));

export const LazyDonutCanvas = (props: DonutCanvasProps) => (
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
);
