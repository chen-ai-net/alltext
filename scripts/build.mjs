import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { contentHe } from '../src/data/content-he.mjs';
import { contentEn } from '../src/data/content-en.mjs';
import { renderLayout } from '../src/templates/layout.mjs';
import {
  renderHomePage,
  renderAboutPage,
  renderServicesPage,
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

// Generate a clean, valid minimal PDF for Company Profile download (demo placeholder)
function buildDemoCompanyProfilePdf() {
  const lines = [
    'AllText Advanced Office Services Ltd. (Est. 2006)',
    'Israeli Company Reg. No. (H.P.): 514503713',
    '------------------------------------------------------------',
    'Core Services:',
    '- Professional Document, Legal & Notarized Translation (40+ Languages)',
    '- Simultaneous, Consecutive & 24/7 Telephonic Interpreting',
    '- Legal & Institutional Audio Recording and Protocol Transcription',
    '- Video Subtitling, Timecoding & Dubbing',
    '- Public & Corporate Tender Writing Consulting',
    '- Israeli Sign Language Interpreting & 24/7 Live Answering Desk',
    '------------------------------------------------------------',
    'Public Sector Track Record:',
    'Selected in Israeli Accountant General & Ministry tenders; serving',
    'government ministries, defense units, courts, law firms, and global clients.',
    '------------------------------------------------------------',
    'Contact:',
    'Phone: 1-700-722-227 | +972-72-211-1102 | Fax: 03-5715725',
    'Email: office@alltext.co.il | Web: https://alltext.co.il',
    'Address: 5 Druyanov St., Tel Aviv 63143, Israel',
    '(Placeholder PDF - replace with official AllText designed PDF)'
  ];

  const escapePdf = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const streamCommands = ['BT', '/F1 12 Tf', '50 750 Td', '18 TL'];
  lines.forEach((line, idx) => {
    if (idx === 0) {
      streamCommands.push(`(${escapePdf(line)}) Tj`);
    } else {
      streamCommands.push(`T* (${escapePdf(line)}) Tj`);
    }
  });
  streamCommands.push('ET');
  const streamBody = streamCommands.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamBody, 'utf8')} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

// Clean dist
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// Copy static assets
const assetFiles = [
  'styles.css',
  'main.js',
  'hero-language-grid.svg',
  'og-share.svg',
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

// Write demo downloadable Company Profile PDF
writeDistFile('assets/AllText-Company-Profile.pdf', buildDemoCompanyProfilePdf());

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
const lastMod = '2026-12-23';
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

> AllText (AllText Advanced Office Services Ltd., Israeli Company Reg. No. 514503713) is an established translation, simultaneous interpreting, legal transcription, subtitling, and public-tender consulting company based in Tel Aviv, Israel. Active since 2006, AllText serves Israeli government ministries, defense and public-sector bodies, courts, law firms, academic institutions, and international organizations in 40+ languages.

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
1. **Professional Translation & Editing (תרגום ועריכה):** Legal contracts, court rulings, notarized translations, public tenders, medical, technical, corporate, academic, and website localization.
2. **Simultaneous, Consecutive & Telephonic Interpreting (מתורגמנות):** Real-time conference simultaneous interpreting, consecutive interpreting for hearings/delegations in Israel, and 24/7 remote interpreting.
3. **Recording, Transcription & Typing (הקלטה, תמלול והקלדה):** Audio recording and verbatim protocol transcription for courts, government committees, board meetings, and research interviews under strict NDA.
4. **Subtitling & Dubbing (כתוביות ודיבוב):** Multilingual video translation, frame-accurate timecoding (SRT/VTT or burned-in), accessible captions, and voice-over.
5. **Tender Writing Consulting (ייעוץ בכתיבת מכרזים):** Editorial and structural consulting for public-sector and corporate tender documents and bid submissions.
6. **Sign Language & 24/7 Live Business Answering (שפת הסימנים ומענה אנושי):** Certified Israeli Sign Language interpreting and 24/7 tailored live telephone answering services.

## Canonical Pages (עברית — Hebrew)
- [דף הבית](https://alltext.co.il/): סקירת החברה, נתונים מרכזיים ושירותים.
- [אודות](https://alltext.co.il/about/): סיפור החברה מאז 2006, זכייה במכרזים ממשלתיים וערכי החברה.
- [שירותים](https://alltext.co.il/services/): פירוט מלא של שירותי התרגום, המתורגמנות והתמלול ושאלות נפוצות.
- [לקוחות ופרויקטים](https://alltext.co.il/clients/): מגזרי לקוחות, דוגמאות פרויקטים ותיק ספק רשמי לבודקי מכרזים במגזר הציבורי.
- [צור קשר](https://alltext.co.il/contact/): טלפון, וואטסאפ, דוא"ל וכתובת המשרד בתל אביב.
- [הצהרת נגישות](https://alltext.co.il/accessibility/): עמידה בתקן הישראלי ת"י 5568 רמה AA.
- [מדיניות פרטיות](https://alltext.co.il/privacy/): מדיניות פרטיות ואבטחת מידע.

## Canonical Pages (English)
- [Home](https://alltext.co.il/en/): Company overview, key figures, and service highlights for international clients.
- [About](https://alltext.co.il/en/about/): History since 2006, Israeli public-sector track record, and core values.
- [Services](https://alltext.co.il/en/services/): Detailed overview of Hebrew & multilingual translation, interpreting, transcription, and FAQs.
- [Clients & Projects](https://alltext.co.il/en/clients/): Client sectors, representative projects, and official vendor registration dossier (Reg. 514503713).
- [Contact](https://alltext.co.il/en/contact/): Direct Tel Aviv office phone, WhatsApp, email, and address.
- [Accessibility Statement](https://alltext.co.il/en/accessibility/): WCAG 2.1 AA / IS 5568 compliance details.
- [Privacy Policy](https://alltext.co.il/en/privacy/): Data handling and confidentiality policy.
`;
writeDistFile('llms.txt', llmsTxt);

// 301 Redirect Mapping from legacy alltext.co.il URLs (~22 legacy service/blog/info slugs)
const legacyRedirects = [
  // Legacy main pages
  ['/אודות', '/about/'],
  ['/אודות-אולטקסט', '/about/'],
  ['/about-us', '/en/about/'],
  ['/לקוחות', '/clients/'],
  ['/לקוחותינו', '/clients/'],
  ['/צור-קשר', '/contact/'],
  ['/contact-us', '/en/contact/'],
  // Legacy individual service pages -> consolidated /services/ with section anchors
  ['/שירותי-תרגום', '/services/#translation-editing'],
  ['/תרגום-מסמכים', '/services/#translation-editing'],
  ['/תרגום-משפטי', '/services/#translation-editing'],
  ['/תרגום-נוטריוני', '/services/#translation-editing'],
  ['/תרגום-לאנגלית', '/services/#translation-editing'],
  ['/תרגום-לרוסית', '/services/#translation-editing'],
  ['/תרגום-לספרדית', '/services/#translation-editing'],
  ['/תרגום-קורות-חיים', '/services/#translation-editing'],
  ['/תרגום-אתרים', '/services/#translation-editing'],
  ['/מתורגמנות', '/services/#interpreting'],
  ['/תרגום-סימולטני', '/services/#interpreting'],
  ['/תרגום-טלפוני', '/services/#interpreting'],
  ['/תמלול', '/services/#recording-transcription'],
  ['/תמלול-הקלטות', '/services/#recording-transcription'],
  ['/שירותי-קלדנות', '/services/#recording-transcription'],
  ['/הקלטת-דיונים', '/services/#recording-transcription'],
  ['/כתוביות-ודיבוב', '/services/#subtitling-dubbing'],
  ['/ייעוץ-בכתיבת-מכרזים', '/services/#tender-consulting'],
  ['/מענה-אנושי-לעסקים', '/services/#additional-services'],
  ['/תרגום-לשפת-הסימנים', '/services/#additional-services'],
  // Legacy blog / articles category -> /services/
  ['/blog', '/services/'],
  ['/בלוג', '/services/'],
  ['/מאמרים', '/services/']
];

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

console.log(`Built ${routePairs.length * 2 + 1} HTML pages + SEO/AI/301 artifacts into ${DIST}`);
