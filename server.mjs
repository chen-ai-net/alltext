import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { legacyRedirects } from './src/data/redirects.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, 'dist');

// Fail-safe: ensure dist/ exists before serving (e.g. if started directly without prebuild)
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  await import('./scripts/build.mjs');
}

const PORT = Number(process.env.PORT) || 8080;
const HOST = '0.0.0.0';

// Build O(1) lookup map for legacy 301 redirects (normalized without trailing slash)
const redirectMap = new Map();
for (const [from, to] of legacyRedirects) {
  const normalized = from.replace(/\/+$/, '');
  redirectMap.set(normalized, to);
  redirectMap.set(encodeURI(normalized), to);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.svg', '.xml', '.txt', '.json']);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

function sendBuffer(req, res, statusCode, contentType, cacheControl, bodyBuffer, compressible) {
  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    Vary: 'Accept-Encoding'
  };

  if (req.method === 'HEAD') {
    res.writeHead(statusCode, headers);
    res.end();
    return;
  }

  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (compressible && bodyBuffer.length > 512 && /\bgzip\b/i.test(acceptEncoding)) {
    const gz = zlib.gzipSync(bodyBuffer);
    headers['Content-Encoding'] = 'gzip';
    headers['Content-Length'] = gz.length;
    res.writeHead(statusCode, headers);
    res.end(gz);
    return;
  }

  headers['Content-Length'] = bodyBuffer.length;
  res.writeHead(statusCode, headers);
  res.end(bodyBuffer);
}

export function createRequestHandler() {
  const notFoundPath = path.join(DIST, '404.html');
  const notFoundBuf = fs.existsSync(notFoundPath)
    ? fs.readFileSync(notFoundPath)
    : Buffer.from('404 Not Found', 'utf8');

  return (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { ...SECURITY_HEADERS, Allow: 'GET, HEAD' });
      res.end();
      return;
    }

    const rawUrl = req.url || '/';
    const qIndex = rawUrl.indexOf('?');
    const rawPathname = qIndex === -1 ? rawUrl : rawUrl.slice(0, qIndex);
    const querySuffix = qIndex === -1 ? '' : rawUrl.slice(qIndex);

    // Cloud Run / Load Balancer health check
    if (rawPathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('ok');
      return;
    }

    let decodedPath;
    try {
      decodedPath = decodeURIComponent(rawPathname);
    } catch {
      res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    // 1. Check 301 legacy redirects (supports both decoded Hebrew and encoded paths)
    const stripped = decodedPath !== '/' ? decodedPath.replace(/\/+$/, '') : '/';
    const redirectTarget = redirectMap.get(stripped) || redirectMap.get(rawPathname.replace(/\/+$/, ''));
    if (redirectTarget) {
      res.writeHead(301, {
        ...SECURITY_HEADERS,
        Location: encodeURI(redirectTarget)
      });
      res.end();
      return;
    }

    // Block hidden dotfiles (.htaccess, _redirects)
    const baseName = path.posix.basename(decodedPath);
    if (baseName.startsWith('.') || baseName === '_redirects') {
      sendBuffer(req, res, 404, 'text/html; charset=utf-8', 'no-cache', notFoundBuf, true);
      return;
    }

    // Safe path resolution inside DIST
    const candidatePath = path.resolve(DIST, '.' + decodedPath);
    if (!candidatePath.startsWith(DIST)) {
      sendBuffer(req, res, 404, 'text/html; charset=utf-8', 'no-cache', notFoundBuf, true);
      return;
    }

    // 2. Directory handling: enforce trailing slash for canonical SEO consistency
    if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isDirectory()) {
      if (!decodedPath.endsWith('/')) {
        res.writeHead(301, {
          ...SECURITY_HEADERS,
          Location: encodeURI(decodedPath + '/') + querySuffix
        });
        res.end();
        return;
      }

      const indexFile = path.join(candidatePath, 'index.html');
      if (fs.existsSync(indexFile)) {
        const buf = fs.readFileSync(indexFile);
        sendBuffer(req, res, 200, 'text/html; charset=utf-8', 'public, max-age=300', buf, true);
        return;
      }
    }

    // 3. Direct static file handling
    if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
      const ext = path.extname(candidatePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const isAsset = decodedPath.startsWith('/assets/') || ext === '.ico';
      const cacheControl = isAsset ? 'public, max-age=86400' : 'public, max-age=300';
      const buf = fs.readFileSync(candidatePath);
      sendBuffer(req, res, 200, contentType, cacheControl, buf, COMPRESSIBLE_EXTS.has(ext));
      return;
    }

    // 4. Fallback to custom 404.html
    sendBuffer(req, res, 404, 'text/html; charset=utf-8', 'no-cache', notFoundBuf, true);
  };
}

// Start listening when executed directly (`node server.mjs`)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { default: http } = await import('node:http');
  const server = http.createServer(createRequestHandler());
  server.listen(PORT, HOST, () => {
    console.log(`AllText server listening on http://${HOST}:${PORT}`);
  });

  // Graceful shutdown for Google Cloud Run SIGTERM
  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
