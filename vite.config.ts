import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base: the build works at a domain root and in a subdirectory,
  // so the site can be moved without rebuilding.
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 3000 },
  preview: { port: 3000 },
});
