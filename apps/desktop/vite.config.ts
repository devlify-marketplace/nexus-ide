import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  root: path.resolve(__dirname, 'src/renderer'),
  base: './', // relative paths for local filesystem loading in Electron
  build: {
    outDir: path.resolve(__dirname, 'dist/renderer'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'src/renderer/index.html'),
      },
    },
  },
  resolve: {
    alias: {
      '@nexus/core': path.resolve(__dirname, '../../packages/core/src/index.ts'),
      '@nexus/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@nexus/config': path.resolve(__dirname, '../../packages/config/src/index.ts'),
      '@nexus/theme': path.resolve(__dirname, '../../packages/theme/src/index.ts'),
      '@nexus/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
      '@nexus/editor': path.resolve(__dirname, '../../packages/editor/src/index.ts'),
      '@nexus/workspace': path.resolve(__dirname, '../../packages/workspace/src/index.ts'),
      '@nexus/terminal': path.resolve(__dirname, '../../packages/terminal/src/index.ts'),
      '@nexus/git': path.resolve(__dirname, '../../packages/git/src/index.ts'),
      '@nexus/debugger': path.resolve(__dirname, '../../packages/debugger/src/index.ts'),
      '@nexus/ai': path.resolve(__dirname, '../../packages/ai/src/index.ts'),
      '@nexus/plugins': path.resolve(__dirname, '../../packages/plugins/src/index.ts'),
      '@nexus/services': path.resolve(__dirname, '../../packages/services/src/index.ts'),
      '@nexus/assets': path.resolve(__dirname, '../../packages/assets/src/index.ts'),
    },
  },
});
