import { Component } from 'react';
import type { ReactNode } from 'react';

interface DonutErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface DonutErrorBoundaryState {
  hasError: boolean;
}

export class DonutErrorBoundary extends Component<DonutErrorBoundaryProps, DonutErrorBoundaryState> {
  state: DonutErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): DonutErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
