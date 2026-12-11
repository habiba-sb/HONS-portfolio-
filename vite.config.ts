import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the build work from any folder or sub-path (Vercel, Netlify, GitHub Pages, ...)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
