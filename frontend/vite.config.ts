import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  server: {
    host: '127.0.0.1', strictPort: true,
    fs: { allow: [fileURLToPath(new URL('.', import.meta.url)), fileURLToPath(new URL('../docs/assets', import.meta.url))] },
    proxy: { '/api': 'http://127.0.0.1:8012' }
  },
  preview: { host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:8012' } },
});
