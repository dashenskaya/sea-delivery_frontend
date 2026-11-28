import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const icons = [192, 512].map(size => ({
  src: `icons/route-${size}.png`,
  sizes: `${size}x${size}`,
  type: 'image/png',
}));

const media = ['media/default-route.jpg', 'media/default-route.mp4'];

export function pagesPwa(): Plugin {
  return {
    name: 'sea-routes-pwa',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return {
        html,
        tags: [
          { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
          { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './icons/route-192.png' }, injectTo: 'head' },
        ],
      };
    },
    generateBundle(_, bundle) {
      const manifest = JSON.stringify({
        id: './',
        name: 'Морские маршруты',
        short_name: 'Маршруты',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#09388a',
        background_color: '#f5f6f8',
        icons,
      }, null, 2);
      const publicAssets = [...icons.map(icon => icon.src), ...media];
      const files = [...new Set(['index.html', 'manifest.webmanifest', ...Object.keys(bundle), ...publicAssets])].sort();
      const worker = readFileSync(resolve('scripts/service-worker.js'), 'utf8');
      const version = createHash('sha256').update(worker).update(manifest).update(JSON.stringify(files));
      for (const file of Object.values(bundle)) version.update(file.type === 'asset' ? file.source : file.code);
      for (const file of publicAssets) version.update(readFileSync(resolve('public', file)));

      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifest });
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const VERSION = ${JSON.stringify(version.digest('hex').slice(0, 12))};\nconst FILES = ${JSON.stringify(files)};\n${worker}`,
      });
    },
  };
}
