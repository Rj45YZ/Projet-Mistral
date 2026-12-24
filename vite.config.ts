import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@react-three/drei')) return 'three-drei';
          if (id.includes('node_modules/@react-three/fiber')) return 'three-fiber';
          if (id.includes('node_modules/three-stdlib')) return 'three-stdlib';
          if (id.includes('node_modules/three')) return 'three-core';
          if (id.includes('node_modules/gsap')) return 'gsap';
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    setupFiles: './src/tests/setup.ts',
  },
});
