// Server Node không cần thư viện: phục vụ website + API lead.
// Dùng để chạy thử trên máy (node server.js) hoặc triển khai trên VPS (pm2 start server.js).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Nạp biến môi trường từ file .env (nếu có)
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/(^|\s+)#.*$/, '').trim().replace(/^["']|["']$/g, '');
  });
} catch (e) {}

const { handleLead } = require('./lib/lead-core');
const ROOT = path.join(__dirname, 'public');
const PORT = +process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.ico': 'image/x-icon' };
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' };

function readBody(req, limit = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveFile(req, res, file, status = 200) {
  const ext = path.extname(file);
  const type = TYPES[ext] || 'application/octet-stream';
  const headers = { 'Content-Type': type, ...SEC };
  headers['Cache-Control'] = /\/assets\/(img|fonts)\//.test(file) ? 'public, max-age=31536000, immutable' : (/\/assets\//.test(file) ? 'public, max-age=600' : 'no-cache');
  const gz = /text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '');
  if (gz) headers['Content-Encoding'] = 'gzip';
  res.writeHead(status, headers);
  const stream = fs.createReadStream(file);
  (gz ? stream.pipe(zlib.createGzip()) : stream).pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/lead') {
    if (req.method !== 'POST') { res.writeHead(405, { Allow: 'POST' }); return res.end(); }
    let body = {};
    try {
      const raw = await readBody(req);
      body = (req.headers['content-type'] || '').includes('json') ? JSON.parse(raw || '{}') : Object.fromEntries(new URLSearchParams(raw));
    } catch (e) { res.writeHead(400, { 'Content-Type': 'application/json' }); return res.end('{"ok":false,"error":"Dữ liệu không hợp lệ"}'); }
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
    const r = await handleLead({ body, ip, ua: req.headers['user-agent'] || '', origin: req.headers.origin || '' });
    if ((req.headers['content-type'] || '').includes('x-www-form-urlencoded')) {
      res.writeHead(303, { Location: r.json.ok ? '/cam-on' : '/?loi=1#dang-ky' }); return res.end();
    }
    res.writeHead(r.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(r.json));
  }
  // Tệp tĩnh + "clean URL" (/cam-on -> cam-on.html)
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  let file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return serveFile(req, res, file);
  return serveFile(req, res, path.join(ROOT, '404.html'), 404);
}).listen(PORT, () => console.log(`The Sholi đang chạy tại http://localhost:${PORT}`));
