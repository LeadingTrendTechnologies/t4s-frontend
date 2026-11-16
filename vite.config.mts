import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({ include: ['buffer', 'process'] }),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false,
      includeManifestIcons: false,
      workbox: {
        // Route scripts stay out of the install precache so the first visit
        // only downloads the screen that was opened. Hashed chunks are
        // cached the first time that route loads.
        globPatterns: ['**/*.{css,html,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/.*\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'js-chunks',
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
        ],
      },
    }),
  ],
  define: { global: 'globalThis' },
  resolve: { tsconfigPaths: true },
  server: { port: 3000, open: true },
  build: { outDir: 'build' },
});
