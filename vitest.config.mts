import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^src\//, replacement: `${path.resolve(rootDir, 'src')}/` },
      {
        find: 'virtual:pwa-register',
        replacement: path.resolve(rootDir, 'src/test/pwaRegisterMock.ts'),
      },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: false,
    experimental: {
      diagnostics: { isolate: false },
    },
  },
});
