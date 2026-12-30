import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createRequestHandler } from '../server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist');

function walkHtmlFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const errors = [];
const htmlFiles = walkHtmlFiles(DIST);

if (htmlFiles.length !== 17) {
  errors.push(`Expected 17 HTML files (8 HE + 8 EN + 404), found ${htmlFiles.length}`);
}

const titles = new Set();
const descriptions = new Set();

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');

  // 1. Check lang and dir attributes
  const isEn = rel.startsWith('en/');
  const expectedLang = isEn ? 'en' : 'he';
  const expectedDir = isEn ? 'ltr' : 'rtl';
  if (!html.includes(`<html lang="${expectedLang}" dir="${expectedDir}">`)) {
    errors.push(`[${rel}] Missing or invalid <html lang="${expectedLang}" dir="${expectedDir}">`);
  }

  // 2. Check unique title & description
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch || !titleMatch[1].trim()) {
    errors.push(`[${rel}] Missing <title>`);
  } else {
    if (titles.has(titleMatch[1])) {
      errors.push(`[${rel}] Duplicate <title>: ${titleMatch[1]}`);
    }
    titles.add(titleMatch[1]);
  }

  const descMatch = html.match(/<meta name="description" content="([^"]+)">/);
  if (!descMatch || !descMatch[1].trim()) {
    errors.push(`[${rel}] Missing meta description`);
  } else {
    if (descriptions.has(descMatch[1])) {
      errors.push(`[${rel}] Duplicate meta description`);
    }
    descriptions.add(descMatch[1]);
  }

  // 3. Single H1 & Sequential Heading Hierarchy
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
  const h1Count = headings.filter((h) => h === 1).length;
  if (h1Count !== 1) {
    errors.push(`[${rel}] Expected exactly 1 <h1>, found ${h1Count}`);
  }
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] - headings[i - 1] > 1) {
      errors.push(`[${rel}] Skipped heading level from h${headings[i - 1]} to h${headings[i]}`);
    }
  }

  // 4. Alt text on every <img>
  const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  for (const img of imgTags) {
    const altMatch = img.match(/\balt="([^"]+)"/);
    if (!altMatch || !altMatch[1].trim()) {
      errors.push(`[${rel}] Image missing descriptive alt text: ${img}`);
    }
  }

  // 5. Form inputs have explicit <label for="...">
  const formControls = [...html.matchAll(/<(?:input|textarea|select)\b[^>]*\bid="([^"]+)"[^>]*>/gi)];
  for (const ctrl of formControls) {
    const id = ctrl[1];
    if (!html.includes(`for="${id}"`)) {
      errors.push(`[${rel}] Form control #${id} missing <label for="${id}">`);
    }
  }

  // 6. Forbidden vague link texts
  if (/לחצו כאן|הקליקו כאן|>click here<|>here</i.test(html)) {
    errors.push(`[${rel}] Contains non-descriptive link text ("לחצו כאן" / "click here")`);
  }

  // 7. JSON-LD Schema validity
  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!jsonLdMatch) {
    errors.push(`[${rel}] Missing Schema.org JSON-LD`);
  } else {
    try {
      const parsed = JSON.parse(jsonLdMatch[1]);
      if (!parsed['@graph'] || parsed['@graph'].length < 2) {
        errors.push(`[${rel}] JSON-LD @graph incomplete`);
      }
    } catch (err) {
      errors.push(`[${rel}] Invalid JSON-LD: ${err.message}`);
    }
  }

  // 8.5 Verify logo-navy.png, favicons, and accessibility toolbar presence on every page
  if (!html.includes('src="/assets/logo-navy.png"')) {
    errors.push(`[${rel}] Missing /assets/logo-navy.png logo image`);
  }
  if (!html.includes('href="/favicon.ico"') || !html.includes('href="/assets/favicon.svg"')) {
    errors.push(`[${rel}] Missing favicon <link> tags`);
  }
  if (!html.includes('data-a11y-widget') || !html.includes('id="a11y-panel"')) {
    errors.push(`[${rel}] Missing Accessibility Toolbar widget`);
  }

  // 8.6 Verify removed items stay absent (tender consulting service & company profile download)
  if (html.includes('tender-consulting') || html.includes('ייעוץ וליווי בכתיבת מכרזים')) {
    errors.push(`[${rel}] Removed service "ייעוץ וליווי בכתיבת מכרזים" still present`);
  }
  if (html.includes('AllText-Company-Profile.pdf') || html.includes('הורדת פרופיל חברה')) {
    errors.push(`[${rel}] Removed "הורדת פרופיל חברה" download still present`);
  }

  // 8. Internal links & anchors verification
  const hrefs = [...html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    const [rawPath, anchor] = href.split('#');
    let targetFile;
    if (rawPath.endsWith('/')) {
      targetFile = path.join(DIST, rawPath.slice(1), 'index.html');
    } else {
      targetFile = path.join(DIST, rawPath.slice(1));
    }
    if (!fs.existsSync(targetFile)) {
      errors.push(`[${rel}] Broken internal reference: ${href} -> ${targetFile}`);
    } else if (anchor && targetFile.endsWith('.html')) {
      const targetHtml = fs.readFileSync(targetFile, 'utf8');
      if (!targetHtml.includes(`id="${anchor}"`)) {
        errors.push(`[${rel}] Missing target anchor #${anchor} in ${rawPath}`);
      }
    }
  }
}

// 9. Verify required SEO & AI artifacts
const requiredArtifacts = [
  'sitemap.xml',
  'robots.txt',
  'llms.txt',
  '_redirects',
  '.htaccess',
  'favicon.ico',
  'assets/logo-navy.png',
  'assets/logo1.png',
  'assets/hands.jpg',
  'assets/favicon.svg',
  'assets/favicon-16x16.png',
  'assets/favicon-32x32.png',
  'assets/apple-touch-icon.png',
  'assets/styles.css',
  'assets/main.js',
  'assets/og-share.svg'
];

for (const art of requiredArtifacts) {
  const full = path.join(DIST, art);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`Missing or empty artifact: ${art}`);
  }
}

// 9.5 Verify CloudPanel NGINX artifacts
const cloudpanelConfPath = path.resolve(__dirname, '..', 'cloudpanel', 'nginx-alltext.conf');
if (!fs.existsSync(cloudpanelConfPath)) {
  errors.push('Missing cloudpanel/nginx-alltext.conf');
} else {
  const nginxConf = fs.readFileSync(cloudpanelConfPath, 'utf8');
  if (
    !nginxConf.includes('error_page 404 /404.html;') ||
    !nginxConf.includes('location = "/שירותי-תרגום" { return 301 "/services/#translation-editing"; }')
  ) {
    errors.push('cloudpanel/nginx-alltext.conf is missing custom 404 or Hebrew 301 redirect rules');
  }
}

const stylesCss = fs.readFileSync(path.join(DIST, 'assets', 'styles.css'), 'utf8');
if (!stylesCss.includes('.btn.header-cta-desktop') || !stylesCss.includes('safe-area-inset-bottom')) {
  errors.push('Mobile CSS safeguards (.btn.header-cta-desktop / safe-area-inset-bottom) missing in styles.css');
}
const handleRequest = createRequestHandler();
function simulateRequest(url, headers = {}) {
  return new Promise((resolve) => {
    let statusCode = 200;
    let resHeaders = {};
    const chunks = [];
    const req = { method: 'GET', url, headers };
    const res = {
      writeHead(code, hdrs = {}) {
        statusCode = code;
        resHeaders = hdrs;
      },
      end(body) {
        if (body) {
          chunks.push(Buffer.isBuffer(body) ? body : Buffer.from(String(body)));
        }
        resolve({ statusCode, headers: resHeaders, body: Buffer.concat(chunks) });
      }
    };
    handleRequest(req, res);
  });
}

const healthRes = await simulateRequest('/healthz');
if (healthRes.statusCode !== 200 || healthRes.body.toString() !== 'ok') {
  errors.push('Server /healthz check failed');
}

const homeRes = await simulateRequest('/', { 'accept-encoding': 'gzip' });
if (homeRes.statusCode !== 200 || homeRes.headers['Content-Encoding'] !== 'gzip') {
  errors.push('Server Gzip compression on / failed');
} else {
  const unzipped = zlib.gunzipSync(homeRes.body).toString('utf8');
  if (!unzipped.includes('AllText')) {
    errors.push('Server gzipped homepage content mismatch');
  }
}

const slashRedirect = await simulateRequest('/about');
if (slashRedirect.statusCode !== 301 || slashRedirect.headers.Location !== '/about/') {
  errors.push('Server canonical trailing-slash 301 redirect failed');
}

const aiHeRes = await simulateRequest('/ai-solutions/');
if (aiHeRes.statusCode !== 200 || !aiHeRes.body.toString('utf8').includes('ai-protocols')) {
  errors.push('Server /ai-solutions/ Hebrew page check failed');
}

const aiEnRes = await simulateRequest('/en/ai-solutions/');
if (aiEnRes.statusCode !== 200 || !aiEnRes.body.toString('utf8').includes('ai-protocols')) {
  errors.push('Server /en/ai-solutions/ English page check failed');
}

const hebrewLegacy = await simulateRequest('/' + encodeURIComponent('שירותי-תרגום'));
if (hebrewLegacy.statusCode !== 301 || hebrewLegacy.headers.Location !== '/services/#translation-editing') {
  errors.push('Server Hebrew legacy 301 redirect failed');
}

const dotfileBlocked = await simulateRequest('/.htaccess');
if (dotfileBlocked.statusCode !== 404) {
  errors.push('Server failed to block /.htaccess dotfile');
}

const custom404 = await simulateRequest('/non-existent-route');
if (custom404.statusCode !== 404 || !custom404.body.toString('utf8').includes('404')) {
  errors.push('Server custom 404 response failed');
}

if (errors.length > 0) {
  console.error('Verification FAILED:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
} else {
  console.log(
    `Verification PASSED: ${htmlFiles.length} HTML pages, ${titles.size} unique titles, valid Schema.org JSON-LD, IS 5568 AA structure, 0 broken links, and all SEO/AI/301 files present.`
  );
}
