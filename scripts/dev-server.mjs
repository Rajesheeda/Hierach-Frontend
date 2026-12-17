// Local development server: serves /public and runs the Netlify functions
// in netlify/functions with a local JSON store (no Netlify account needed).
//
//   npm run dev            → http://localhost:8888
//
// Reads ADMIN_PASSWORD from .env (falls back to .env.example for local testing).
import http from 'node:http';
import { promises as fs, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const functionsDir = path.join(root, 'netlify', 'functions');
const PORT = Number(process.env.PORT || 8888);

// --- env
for (const file of ['.env', '.env.example']) {
  const p = path.join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  break;
}
process.env.HAI_LOCAL_STORE ||= path.join(root, '.local-data', 'certificates.json');

// Apply the same Content-Security-Policy as production so CSP problems show up locally
const csp = (/Content-Security-Policy\s*=\s*"([^"]+)"/.exec(readFileSync(path.join(root, 'netlify.toml'), 'utf8')) || [])[1];

// --- functions: map config.path → handler
const routes = new Map();
for (const file of await fs.readdir(functionsDir)) {
  if (!/\.m?js$/.test(file)) continue;
  const mod = await import(pathToFileURL(path.join(functionsDir, file)).href);
  if (mod.config?.path) routes.set(mod.config.path, mod.default);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const started = Date.now();
  try {
    const handler = routes.get(url.pathname);
    if (handler) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length && !['GET', 'HEAD'].includes(req.method) ? Buffer.concat(chunks) : undefined;
      const request = new Request(url, { method: req.method, headers: req.headers, body });
      const response = await handler(request, {});
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return log(req, res, started);
    }

    // Netlify Forms stand-in: in production Netlify stores the submission and shows the
    // form's action page. Locally we print the fields and redirect to that page.
    if (req.method === 'POST') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const fields = Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
      console.log('form submission (local only, not sent anywhere):', fields);
      res.writeHead(303, { location: url.pathname }).end();
      return log(req, res, started);
    }

    // static files
    let filePath = path.normalize(path.join(publicDir, decodeURIComponent(url.pathname)));
    if (!filePath.startsWith(publicDir)) { res.writeHead(403).end('Forbidden'); return log(req, res, started); }
    let stat = await fs.stat(filePath).catch(() => null);
    if (stat?.isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(301, { location: url.pathname + '/' + url.search }).end(); return log(req, res, started); }
      filePath = path.join(filePath, 'index.html');
      stat = await fs.stat(filePath).catch(() => null);
    }
    if (!stat) { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return log(req, res, started); }
    const ext = path.extname(filePath).toLowerCase();
    const headers = { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'no-cache' };
    if (ext === '.html' && csp) headers['content-security-policy'] = csp;
    res.writeHead(200, headers);
    res.end(await fs.readFile(filePath));
  } catch (err) {
    console.error(err);
    res.writeHead(500).end('Server error');
  }
  log(req, res, started);
});

function log(req, res, started) {
  console.log(`${res.statusCode} ${req.method} ${req.url} ${Date.now() - started}ms`);
}

server.listen(PORT, () => {
  console.log(`HierachAI dev server → http://localhost:${PORT}`);
  console.log(`functions: ${[...routes.keys()].join(', ')}`);
  console.log(`local certificate store: ${process.env.HAI_LOCAL_STORE}`);
});
