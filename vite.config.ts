import { defineConfig } from 'vitest/config';

// GitHub Pages serves the site from /Bharat-Ithihaas/, so the production
// bundle must use that as its base path. Dev/preview stay at /.
export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/Bharat-Ithihaas/' : '/',
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          leaflet: ['leaflet'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    globals: true,
  },
});
