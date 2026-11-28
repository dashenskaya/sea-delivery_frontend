import { createReadStream, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { request as httpRequest } from 'node:http';
import { createServer } from 'node:https';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url)).replace(/[\\/]$/, '');
const index = resolve(dist, 'index.html');
readFileSync(index);
const tls = {
  key: readFileSync(new URL('../certs/cert.key', import.meta.url)),
  cert: readFileSync(new URL('../certs/cert.crt', import.meta.url)),
};
const port = Number(process.env.LAB7_PORT ?? 3000);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4',
};

function proxy(req, res, targetPort, path) {
  const upstream = httpRequest({
    hostname: '127.0.0.1', port: targetPort, method: req.method, path,
    headers: { ...req.headers, host: `127.0.0.1:${targetPort}`, 'x-forwarded-proto': 'https' },
  }, response => {
    res.writeHead(response.statusCode ?? 502, response.headers);
    response.on('error', error => res.destroy(error));
    response.pipe(res);
  });
  upstream.setTimeout(60_000, () => upstream.destroy(new Error('Upstream timeout')));
  upstream.on('error', error => {
    if (res.headersSent) return res.destroy(error);
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Локальный сервис недоступен' }));
  });
  res.on('close', () => { if (!res.writableFinished) upstream.destroy(); });
  req.pipe(upstream);
}

async function staticFile(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let file = resolve(dist, `.${decodeURIComponent(pathname)}`);
  if (file !== dist && !file.startsWith(dist + sep)) {
    res.writeHead(403).end();
    return;
  }
  let info = await stat(file, { throwIfNoEntry: false }).catch(error => {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
  });
  if (!info?.isFile()) {
    if (extname(pathname)) {
      res.writeHead(404).end();
      return;
    }
    file = index;
    info = await stat(file);
  }
  const headers = {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'Content-Length': info.size,
    'Accept-Ranges': 'bytes',
  };
  let status = 200;
  let options;
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    const start = range?.[1] ? Number(range[1]) : Math.max(0, info.size - Number(range?.[2]));
    const end = range?.[1] && range[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
    if (!range || (!range[1] && !range[2]) || start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end();
      return;
    }
    status = 206;
    options = { start, end };
    headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
    headers['Content-Length'] = end - start + 1;
  }
  res.writeHead(status, headers);
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file, options);
  res.on('close', () => stream.destroy());
  stream.on('error', error => res.destroy(error));
  stream.pipe(res);
}

createServer(tls, async (req, res) => {
  try {
    const { pathname, search } = new URL(req.url, 'https://localhost');
    if (pathname === '/api' || pathname.startsWith('/api/')) return proxy(req, res, 8080, pathname + search);
    if (pathname.startsWith('/s3/')) return proxy(req, res, 9010, pathname.slice(3) + search);
    await staticFile(req, res, pathname);
  } catch (error) {
    if (res.headersSent) return res.destroy(error);
    res.writeHead(error instanceof URIError ? 400 : 500).end();
  }
}).listen(port, '0.0.0.0', () => console.log(`HTTPS reverse proxy listening on port ${port}`));
