import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const proxy = {
  '/api': process.env.API_PROXY_TARGET || 'http://127.0.0.1:3000',
};

export default defineConfig({
  plugins: [sveltekit()],
  server: { host: true, port: 8080, strictPort: true, proxy },
  preview: { host: true, port: 8080, strictPort: true, proxy },
});
