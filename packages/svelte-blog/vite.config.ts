import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

const proxy = {
  '/api': process.env.API_PROXY_TARGET || 'http://127.0.0.1:3000',
};

export default defineConfig({
  plugins: [svelte()],
  server: { host: true, port: 8080, strictPort: true, proxy },
  preview: { host: true, port: 8080, strictPort: true, proxy },
});
