import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base './' ensures compatibility across Capacitor WebViews, GitHub Pages, and local previews.
// host: true + allowedHosts: true allow LAN mobile testing.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: true,
  },
});
