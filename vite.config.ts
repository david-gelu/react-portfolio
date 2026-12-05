import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        short_name: "David Gelu - Web dev",
        name: "David Gelu - Web developer Portfolio",
        start_url: "/",
        scope: "/",
        orientation: "portrait-primary",
        display: "standalone",
        theme_color: "#2a2a2a",
        icons: [
          { src: '/img/logo/manifest-icon-192.maskable.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/img/logo/manifest-icon-512.maskable.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  css: {
    postcss: {
      plugins: [
        autoprefixer
      ],
    },
  },
  server: {
    open: true,
    port: 3000,
    // host: true, // exposes the dev server to your whole network; enable only when testing from a phone
  },
});