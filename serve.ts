// Offline static HTTP server for Tala & the Sun-Prism Workshop (Node 22 stdlib only).
// Usage: node serve.ts [--port 8080]

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_ROOT = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const args = process.argv.slice(2);
const portFlag = args.indexOf('--port');
const requestedPort = portFlag >= 0 ? Number(args[portFlag + 1]) : 8080;
const PORT =
  Number.isInteger(requestedPort) && requestedPort > 0 && requestedPort < 65536
    ? requestedPort
    : 8080;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  const parsedUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
  let pathname: string;
  try {
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }
  if (pathname === '/' || pathname.endsWith('/')) {
    pathname += 'index.html';
  }
  const targetFile = resolve(join(GAME_ROOT, normalize(pathname)));
  if (targetFile !== GAME_ROOT && !targetFile.startsWith(GAME_ROOT + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const stat = statSync(targetFile);
    if (!stat.isFile()) throw new Error('Not a file');
    const ext = extname(targetFile).toLowerCase();
    res.writeHead(200, {
      'content-type': MIME_TYPES[ext] ?? 'application/octet-stream',
      'content-length': stat.size,
      'cache-control': 'no-store',
    });
    createReadStream(targetFile).pipe(res);
  } catch {
    res.writeHead(404).end('Not Found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Tala & the Sun-Prism Workshop listening at http://127.0.0.1:${PORT}`);
});
