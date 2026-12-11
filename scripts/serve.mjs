import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = fileURLToPath(new URL('../dist/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.hocon': 'text/plain', '.txt': 'text/plain', '.wasm': 'application/wasm' };
export function createServer() {
  return http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    try {
      const url = new URL(req.url, 'http://localhost');
      const requested = decodeURIComponent(url.pathname);
      const file = path.resolve(ROOT, `.${requested === '/' ? '/index.html' : requested}`);
      if (!file.startsWith(ROOT) || !(await stat(file)).isFile()) { res.writeHead(404); return res.end('Not found'); }
      const data = await readFile(file); res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
      res.writeHead(200); return res.end(req.method === 'HEAD' ? undefined : data);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.FORMBRIDGE_PORT || 4178);
  const server = createServer();
  server.listen(port, '127.0.0.1', () => console.log(`FormBridge Local: http://127.0.0.1:${port}`));
}
