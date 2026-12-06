const http = require('http');
const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream');
const { createGzip } = require('zlib');

const PORT = process.env.PORT || 8888;
const ROOT = path.resolve(__dirname, '..');
const COMPRESSIBLE_EXTENSIONS = new Set(['.html', '.css', '.js', '.svg', '.json', '.txt', '.xml']);
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.xml': 'application/xml'
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let reqPath = url.pathname;
  if (reqPath.endsWith('/')) reqPath += 'index.html';
  else if (/^\/[a-z0-9-]+$/.test(reqPath)) reqPath += '.html';

  const filePath = path.join(ROOT, reqPath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(path.join(ROOT, '404.html')).pipe(res);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const headers = { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' };
    const compressible = stats.size >= 1024 && COMPRESSIBLE_EXTENSIONS.has(ext);
    const gzip = (req.headers['accept-encoding'] || '').match(/(?:^|,)\s*gzip(?:\s*;\s*q=([\d.]+))?\s*(?=,|$)/i);
    const useGzip = compressible && gzip && Number(gzip[1] ?? 1) > 0;

    if (compressible) headers.Vary = 'Accept-Encoding';
    if (useGzip) headers['Content-Encoding'] = 'gzip';
    else headers['Content-Length'] = stats.size;

    res.writeHead(200, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const source = fs.createReadStream(filePath);
    const streams = useGzip ? [source, createGzip(), res] : [source, res];
    pipeline(...streams, error => {
      if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error('Asset transfer failed', reqPath, error.message);
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running at http://127.0.0.1:${PORT}/`);
});
