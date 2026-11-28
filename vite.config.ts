import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pagesPwa } from './scripts/pages-pwa';

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages';
  const repository = process.env.PAGES_REPOSITORY ?? process.env.GITHUB_REPOSITORY?.split('/')[1];
  const configuredPath = process.env.PAGES_BASE_PATH;
  if (pages && configuredPath === undefined && !repository) {
    throw new Error('Set PAGES_REPOSITORY to the GitHub repository name.');
  }
  const pagesBase = `${(configuredPath ?? `/${repository}`).replace(/\/+$/, '')}/`;
  return {
    base: pages ? pagesBase : '/',
    build: { outDir: pages ? 'dist-pages' : 'dist' },
    plugins: [react(), ...(pages ? [pagesPwa()] : [])],
    server: {
      host: '127.0.0.1', port: 3000, strictPort: true,
      proxy: {
        '/api': { target: 'http://127.0.0.1:8080', changeOrigin: true },
        '/s3': { target: 'http://127.0.0.1:9010', changeOrigin: true, rewrite: path => path.replace(/^\/s3/, '') },
      },
    },
    preview: { host: '127.0.0.1', port: pages ? 4173 : 3000, strictPort: true },
  };
});
