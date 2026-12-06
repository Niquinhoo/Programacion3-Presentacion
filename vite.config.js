import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[/\\]three[/\\]/.test(id)) return 'three-core';
          if (/node_modules[/\\](@react-three|three-stdlib)[/\\]/.test(id)) return 'r3f-drei';
          if (/node_modules[/\\]animejs[/\\]/.test(id)) return 'animejs';
        },
      },
    },
  },
});
