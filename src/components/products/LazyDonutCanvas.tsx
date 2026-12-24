import { Component, lazy, Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import type { DonutCanvasProps } from './Donut3D';
import { DonutFallback } from './DonutFallback';

const DonutCanvas = lazy(() => import('./Donut3D').then((module) => ({ default: module.DonutCanvas })));

const supportsWebGL = () => {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
};

interface DonutErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface DonutErrorBoundaryState {
  hasError: boolean;
}

class DonutErrorBoundary extends Component<DonutErrorBoundaryProps, DonutErrorBoundaryState> {
  state: DonutErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): DonutErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export const LazyDonutCanvas = (props: DonutCanvasProps) => {
  const [webglAvailable] = useState(supportsWebGL);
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
