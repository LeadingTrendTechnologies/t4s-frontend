import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({ include: ['buffer', 'process'] }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      includeManifestIcons: false,
      injectManifest: {
        // Route scripts stay out of the install precache so the first visit
        // only downloads the screen that was opened. Hashed chunks are
        // cached the first time that route loads.
        globPatterns: ['**/*.{css,html,woff2}'],
      },
    }),
  ],
  define: { global: 'globalThis' },
  resolve: { tsconfigPaths: true },
  server: { port: 3000, open: true },
  build: { outDir: 'build' },
});
