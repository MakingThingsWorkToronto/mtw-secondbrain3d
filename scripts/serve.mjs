import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const root = path.resolve(import.meta.dirname, '..');
export const project = { id: JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).name, repoRoot: root };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ttf': 'font/ttf' };

export function createPreviewServer(service = 'preview') {
  return http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/__workspace') {
        res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
        return res.end(JSON.stringify({ ok: true, project, service }));
      }
      const file = path.resolve(root, '.' + decodeURIComponent(url.pathname) + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(root + path.sep) || path.relative(root, file).split(path.sep).some(part => part.startsWith('.'))) {
        res.writeHead(403); return res.end();
      }
      const info = fs.statSync(file);
      if (!info.isFile()) throw Error('Not a file');
      res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'content-length': info.size });
      if (req.method === 'HEAD') return res.end();
      const stream = fs.createReadStream(file);
      stream.on('error', () => res.destroy());
      res.on('close', () => stream.destroy());
      stream.pipe(res);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const server = createPreviewServer();
  const port = Number(process.argv[2] || 9100);
  server.on('error', error => { console.error(`Preview: port ${port} unavailable: ${error.message}`); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
  const stop = () => { server.close(() => process.exit()); server.closeAllConnections?.(); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
