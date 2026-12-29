import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (name) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: { input: { main: page('index.html'), demo: page('demo.html'), checkout: page('checkout.html') } },
  },
});
