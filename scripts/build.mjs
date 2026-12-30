import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { contentHe } from '../src/data/content-he.mjs';
import { contentEn } from '../src/data/content-en.mjs';
import { legacyRedirects } from '../src/data/redirects.mjs';
import { renderLayout } from '../src/templates/layout.mjs';
import {
  renderHomePage,
  renderAboutPage,
  renderServicesPage,
  renderAiPage,
  renderClientsPage,
  renderContactPage,
  renderLegalPage,
  renderNotFoundPage
} from '../src/templates/pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://alltext.co.il';

function writeDistFile(relPath, contents) {
  const fullPath = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, contents);
}

function buildServicesSchemas(data, pagePath) {
  const orgId = `${SITE_ORIGIN}/#organization`;
  const pageUrl = `${SITE_ORIGIN}${pagePath}`;

  const offerCatalog = {
    '@type': 'Service',
    '@id': `${pageUrl}#services`,
    provider: { '@id': orgId },
    name: data.pages.services.h1,
    areaServed: ['IL', 'Worldwide'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: data.lang === 'he' ? 'שירותי AllText' : 'AllText Language Services',
      itemListElement: data.servicesList.map((srv) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: srv.title,
          description: srv.fullDesc,
          url: `${pageUrl}#${srv.id}`
        }
      }))
    }
  };

  const faqSchema = {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: data.pages.services.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  };

  return [offerCatalog, faqSchema];
}

function buildAiSchemas(data, pagePath) {
  const orgId = `${SITE_ORIGIN}/#organization`;
  const pageUrl = `${SITE_ORIGIN}${pagePath}`;
  const aiPage = data.pages.ai;

  const aiOfferCatalog = {
    '@type': 'Service',
    '@id': `${pageUrl}#ai-services`,
    provider: { '@id': orgId },
    name: aiPage.h1,
    description: aiPage.metaDescription,
    areaServed: ['IL', 'Worldwide'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: data.lang === 'he' ? 'פתרונות AI ובקרה אנושית — AllText' : 'AllText Managed AI & Human-in-the-Loop Solutions',
      itemListElement: aiPage.solutions.map((sol) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: sol.title,
          description: sol.desc,
          url: `${pageUrl}#${sol.id}`
        }
      }))
    }
  };

  const faqSchema = {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: aiPage.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  };

  return [aiOfferCatalog, faqSchema];
}

// Clean dist
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// Copy static assets
const assetFiles = [
  'styles.css',
  'main.js',
  'hands.jpg',
  'hero-language-grid.svg',
  'og-share.svg',
  'logo-navy.png',
  'logo1.png',
  'favicon.svg',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'apple-touch-icon.png',
  'favicon.ico'
];
for (const file of assetFiles) {
  const srcFile = path.join(ROOT, 'src', 'assets', file);
  const destFile = path.join(DIST, 'assets', file);
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.copyFileSync(srcFile, destFile);
}

// Also place favicon.ico at root (/favicon.ico) for universal browser discovery
fs.copyFileSync(path.join(ROOT, 'src', 'assets', 'favicon.ico'), path.join(DIST, 'favicon.ico'));

// Copy sliced client logo PNGs (src/assets/clients -> dist/assets/clients)
const clientsSrcDir = path.join(ROOT, 'src', 'assets', 'clients');
if (fs.existsSync(clientsSrcDir)) {
  const clientsDestDir = path.join(DIST, 'assets', 'clients');
  fs.mkdirSync(clientsDestDir, { recursive: true });
  for (const file of fs.readdirSync(clientsSrcDir)) {
    if (file.endsWith('.png')) {
      fs.copyFileSync(path.join(clientsSrcDir, file), path.join(clientsDestDir, file));
    }
  }
}

// Page route definitions (7 bilingual pairs)
const routePairs = [
  {
    key: 'home',
    hePath: '/',
    enPath: '/en/',
    heOut: 'index.html',
    enOut: 'en/index.html',
    render: (d) => renderHomePage(d)
  },
  {
    key: 'about',
    hePath: '/about/',
    enPath: '/en/about/',
    heOut: 'about/index.html',
    enOut: 'en/about/index.html',
    render: (d) => renderAboutPage(d)
  },
  {
    key: 'services',
    hePath: '/services/',
    enPath: '/en/services/',
    heOut: 'services/index.html',
    enOut: 'en/services/index.html',
    render: (d) => renderServicesPage(d),
    extraSchemas: (d, p) => buildServicesSchemas(d, p)
  },
  {
    key: 'ai',
    hePath: '/ai-solutions/',
    enPath: '/en/ai-solutions/',
    heOut: 'ai-solutions/index.html',
    enOut: 'en/ai-solutions/index.html',
    render: (d) => renderAiPage(d),
    extraSchemas: (d, p) => buildAiSchemas(d, p)
  },
  {
    key: 'clients',
    hePath: '/clients/',
    enPath: '/en/clients/',
    heOut: 'clients/index.html',
    enOut: 'en/clients/index.html',
    render: (d) => renderClientsPage(d)
  },
  {
    key: 'contact',
    hePath: '/contact/',
    enPath: '/en/contact/',
    heOut: 'contact/index.html',
    enOut: 'en/contact/index.html',
    render: (d) => renderContactPage(d)
  },
  {
    key: 'accessibility',
    hePath: '/accessibility/',
    enPath: '/en/accessibility/',
    heOut: 'accessibility/index.html',
    enOut: 'en/accessibility/index.html',
    render: (d) => renderLegalPage(d, 'accessibility')
  },
  {
    key: 'privacy',
    hePath: '/privacy/',
    enPath: '/en/privacy/',
    heOut: 'privacy/index.html',
    enOut: 'en/privacy/index.html',
    render: (d) => renderLegalPage(d, 'privacy')
  }
];

for (const route of routePairs) {
  // Hebrew version
  const heHtml = renderLayout({
    data: contentHe,
    pageKey: route.key,
    pageMeta: contentHe.pages[route.key],
    hePath: route.hePath,
    enPath: route.enPath,
    bodyHtml: route.render(contentHe),
    extraSchemas: route.extraSchemas ? route.extraSchemas(contentHe, route.hePath) : []
  });
  writeDistFile(route.heOut, heHtml);

  // English version
  const enHtml = renderLayout({
    data: contentEn,
    pageKey: route.key,
    pageMeta: contentEn.pages[route.key],
    hePath: route.hePath,
    enPath: route.enPath,
    bodyHtml: route.render(contentEn),
    extraSchemas: route.extraSchemas ? route.extraSchemas(contentEn, route.enPath) : []
  });
  writeDistFile(route.enOut, enHtml);
}

// 404 Page
const notFoundHtml = renderLayout({
  data: contentHe,
  pageKey: '404',
  pageMeta: {
    metaTitle: '404 — העמוד לא נמצא | Page Not Found — AllText',
    metaDescription: 'העמוד המבוקש לא נמצא באתר AllText. חזרה לדף הבית בעברית או באנגלית.'
  },
  hePath: '/',
  enPath: '/en/',
  bodyHtml: renderNotFoundPage(contentHe),
  noIndex: true
});
writeDistFile('404.html', notFoundHtml);

// Bilingual XML Sitemap with xhtml:link hreflang annotations
const lastMod = '2026-12-29';
const sitemapEntries = routePairs
  .flatMap((r) => [
    { loc: `${SITE_ORIGIN}${r.hePath}`, he: `${SITE_ORIGIN}${r.hePath}`, en: `${SITE_ORIGIN}${r.enPath}` },
    { loc: `${SITE_ORIGIN}${r.enPath}`, he: `${SITE_ORIGIN}${r.hePath}`, en: `${SITE_ORIGIN}${r.enPath}` }
  ])
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastMod}</lastmod>
    <xhtml:link rel="alternate" hreflang="he" href="${u.he}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${u.en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${u.he}"/>
  </url>`
  )
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries}
</urlset>
`;
writeDistFile('sitemap.xml', sitemapXml);

// robots.txt explicitly welcoming search engines AND AI crawlers (ChatGPT, Claude, Gemini, Perplexity)
const robotsTxt = `# AllText (alltext.co.il) — Search & AI Crawlers Configuration
User-agent: *
Allow: /

# Explicit permission for AI Search & Answer Engines
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
writeDistFile('robots.txt', robotsTxt);

// llms.txt structured factual summary for AI assistants
const llmsTxt = `# AllText (אולטקסט שירותי משרד מתקדמים בע"מ)

> AllText (AllText Advanced Office Services Ltd., Israeli Company Reg. No. 514503713) is an established document translation, simultaneous interpreting, recording, transcription, typing, and linguistic accessibility company based in Tel Aviv, Israel. Active since 2006, AllText serves Israeli government ministries, defense and public-sector bodies, courts, law firms, academic institutions, and international organizations in 40+ languages.

## Key Facts (פרטי חברה מרכזיים)
- **Legal Name (HE):** אולטקסט שירותי משרד מתקדמים בע"מ
- **Legal Name (EN):** AllText Advanced Office Services Ltd.
- **Company Registration (ח.פ.):** 514503713
- **Operating Since:** 2006 (Incorporated Ltd. in October 2010)
- **Headquarters:** 5 Druyanov St., Tel Aviv 63143, Israel (רחוב דרויאנוב 5, תל אביב-יפו)
- **Phone:** 1-700-722-227 | +972-72-211-1102
- **Fax:** +972-3-571-5725
- **Email:** office@alltext.co.il
- **Languages:** 40+ languages including Hebrew, English, Arabic, Russian, French, Spanish, German, Italian, Amharic, Tigrinya, Chinese, Japanese, and Israeli Sign Language.

## Core Services (שירותים מרכזיים)
1. **Document Translation & Editing (תרגום מסמכים ועריכה):** Legal contracts, court rulings, notarized translations, public tenders, medical, technical, corporate, academic, and website localization.
2. **Simultaneous, Consecutive & Telephonic Interpreting (מתורגמנות):** Real-time conference simultaneous interpreting, consecutive interpreting for hearings/delegations in Israel, and 24/7 remote interpreting.
3. **Recording, Transcription & Typing (הקלטה, תמלול והקלדה):** Audio recording, verbatim protocol transcription, and professional typing for courts, government committees, board meetings, and research interviews under strict NDA.
4. **Subtitling, Dubbing & Video Accessibility (כתוביות, דיבוב והנגשת וידאו):** Multilingual video translation, frame-accurate timecoding (SRT/VTT or burned-in), accessible captions, and voice-over.
5. **Accessibility, Sign Language & 24/7 Live Answering (הנגשה בשפת הסימנים ומענה אנושי):** Certified Israeli Sign Language interpreting for conference/event accessibility and 24/7 tailored live telephone answering services.
6. **Managed Hybrid AI & Human-in-the-Loop Solutions (פתרונות AI ובקרה אנושית):** Closed-environment AI meeting transcription, protocol formatting, and executive decision/action-item summaries; AI-assisted high-volume document translation with native subject-matter human post-editing; and real-time multilingual captions/translation for Zoom, Microsoft Teams, and hybrid conferences.

## Canonical Pages (עברית — Hebrew)
- [דף הבית](https://alltext.co.il/): סקירת החברה, נתונים מרכזיים ושירותים.
- [אודות](https://alltext.co.il/about/): סיפור החברה מאז 2006, זכייה במכרזים ממשלתיים וערכי החברה.
- [שירותים](https://alltext.co.il/services/): פירוט מלא של שירותי התרגום, המתורגמנות והתמלול ושאלות נפוצות.
- [פתרונות AI](https://alltext.co.il/ai-solutions/): שירות היברידי מנוהל לתמלול וסיכום ישיבות ופרוטוקולים, תרגום מסמכים משולב AI ועריכת מומחה, ותרגום חי לשיחות וידאו וכנסים.
- [לקוחות ופרויקטים](https://alltext.co.il/clients/): מגזרי לקוחות, דוגמאות פרויקטים ותיק ספק רשמי לבודקי מכרזים במגזר הציבורי.
- [צור קשר](https://alltext.co.il/contact/): טלפון, וואטסאפ, דוא"ל וכתובת המשרד בתל אביב.
- [הצהרת נגישות](https://alltext.co.il/accessibility/): עמידה בתקן הישראלי ת"י 5568 רמה AA.
- [מדיניות פרטיות](https://alltext.co.il/privacy/): מדיניות פרטיות ואבטחת מידע.

## Canonical Pages (English)
- [Home](https://alltext.co.il/en/): Company overview, key figures, and service highlights for international clients.
- [About](https://alltext.co.il/en/about/): History since 2006, Israeli public-sector track record, and core values.
- [Services](https://alltext.co.il/en/services/): Detailed overview of Hebrew & multilingual translation, interpreting, transcription, and FAQs.
- [AI Solutions](https://alltext.co.il/en/ai-solutions/): Managed hybrid AI + Human-in-the-Loop meeting transcription & executive summaries, expert-edited AI document translation, and live multilingual video captions.
- [Clients & Projects](https://alltext.co.il/en/clients/): Client sectors, representative projects, and official vendor registration dossier (Reg. 514503713).
- [Contact](https://alltext.co.il/en/contact/): Direct Tel Aviv office phone, WhatsApp, email, and address.
- [Accessibility Statement](https://alltext.co.il/en/accessibility/): WCAG 2.1 AA / IS 5568 compliance details.
- [Privacy Policy](https://alltext.co.il/en/privacy/): Data handling and confidentiality policy.
`;
writeDistFile('llms.txt', llmsTxt);

// 301 Redirect Mapping imported from src/data/redirects.mjs
const netlifyRedirects =
  '# AllText Legacy URL 301 Redirects (Cloudflare Pages / Netlify format)\n' +
  legacyRedirects.map(([from, to]) => `${from} ${to} 301\n${from}/ ${to} 301`).join('\n') +
  '\n';
writeDistFile('_redirects', netlifyRedirects);

const htaccessRedirects =
  '# AllText Legacy URL 301 Redirects (Apache / WordPress format)\n' +
  '<IfModule mod_rewrite.c>\nRewriteEngine On\n' +
  legacyRedirects
    .map(([from, to]) => `Redirect 301 ${encodeURI(from)} ${to}`)
    .join('\n') +
  '\nErrorDocument 404 /404.html\n</IfModule>\n';
writeDistFile('.htaccess', htaccessRedirects);

// CloudPanel / NGINX include snippet (auto-generated from src/data/redirects.mjs)
const cloudpanelDir = path.join(ROOT, 'cloudpanel');
fs.mkdirSync(cloudpanelDir, { recursive: true });

const nginxRedirectBlocks = legacyRedirects
  .map(([from, to]) => {
    const cleanFrom = from.replace(/\/+$/, '');
    return [
      `location = "${cleanFrom}" { return 301 "${to}"; }`,
      `location = "${cleanFrom}/" { return 301 "${to}"; }`
    ].join('\n');
  })
  .join('\n');

const nginxAlltextConf = `# ============================================================================
# AllText (alltext.co.il) — CloudPanel NGINX Include Configuration
# Auto-generated by: npm run build (source: src/data/redirects.mjs)
# Include inside the CloudPanel Vhost server {} block:
#   include /home/<SITE_USER>/htdocs/alltext.co.il/cloudpanel/nginx-alltext.conf;
# ============================================================================

# Canonical redirect: www -> apex domain (https://alltext.co.il)
if ($host = "www.alltext.co.il") {
  return 301 https://alltext.co.il$request_uri;
}

# Security headers
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

# Custom 404 page
error_page 404 /404.html;
location = /404.html {
  internal;
}

# Health check endpoint
location = /healthz {
  access_log off;
  default_type text/plain;
  return 200 "ok";
}

# Block internal / repository metadata files (leaves /.well-known open for Let's Encrypt)
location ~ /\\.git {
  return 404;
}
location = "/.htaccess" {
  return 404;
}
location = "/_redirects" {
  return 404;
}

# Legacy alltext.co.il 301 redirects (Hebrew UTF-8 & English routes)
${nginxRedirectBlocks}
`;

fs.writeFileSync(path.join(cloudpanelDir, 'nginx-alltext.conf'), nginxAlltextConf);

console.log(`Built ${routePairs.length * 2 + 1} HTML pages + SEO/AI/301/CloudPanel artifacts into ${DIST}`);
