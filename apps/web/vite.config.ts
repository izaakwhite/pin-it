import { defineConfig } from 'vite';

// GitHub Pages serves this repo under /pin-it/.
export default defineConfig({ base: '/pin-it/', build: { chunkSizeWarningLimit: 1200 } });
