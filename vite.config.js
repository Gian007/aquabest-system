import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base './' ensures compatibility across Capacitor WebViews, GitHub Pages, and local previews.
// host: true + allowedHosts: true allow LAN mobile devices and public tunnels (Cloudflare/ngrok/VS Code Ports).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: false,
      },
    },
  },
});
