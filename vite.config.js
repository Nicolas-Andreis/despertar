import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Candado de privacidad: la app solo puede cargar cosas de su propio origen.
 * Cualquier intento de conectarse a otro servidor (fetch, imágenes, fuentes, scripts)
 * lo bloquea el navegador. Solo se agrega al build: en desarrollo Vite necesita scripts inline.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const candadoPrivacidad = {
  name: 'candado-privacidad',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
};

/**
 * PWA: instalable y funciona sin internet.
 * El service worker solo guarda los archivos de la propia app (no hay nada externo que guardar).
 * Se registra con un archivo aparte (registerSW.js) y no con un script inline, para respetar la CSP.
 */
const pwa = VitePWA({
  registerType: 'autoUpdate',
  injectRegister: 'script',
  includeAssets: ['icono.svg', 'apple-touch-icon.png'],
  manifest: {
    id: './',
    name: 'Despertar',
    short_name: 'Despertar',
    description: 'Para dejar de fumar. Tus datos quedan solo en tu teléfono.',
    lang: 'es',
    start_url: './',
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F5F2EC',
    theme_color: '#2F5543',
    icons: [
      { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
    navigateFallback: 'index.html',
    cleanupOutdatedCaches: true,
  },
});

// En GitHub Pages la app vive en /<repo>/: el workflow pasa BASE. En local queda '/'.
export default defineConfig({
  base: process.env.BASE || '/',
  plugins: [react(), candadoPrivacidad, pwa],
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
});
