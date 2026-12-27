import { icons } from '../data/icons.mjs';

const SITE_ORIGIN = 'https://alltext.co.il';

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSchemaGraph({ data, pageKey, pageMeta, hePath, enPath, extraSchemas = [] }) {
  const currentPath = data.lang === 'he' ? hePath : enPath;
  const currentUrl = `${SITE_ORIGIN}${currentPath}`;
  const orgId = `${SITE_ORIGIN}/#organization`;

  const organizationSchema = {
    '@type': ['ProfessionalService', 'Organization'],
    '@id': orgId,
    name: data.lang === 'he' ? 'AllText — אולטקסט שירותי משרד מתקדמים בע"מ' : 'AllText Advanced Office Services Ltd.',
    legalName: 'אולטקסט שירותי משרד מתקדמים בע"מ',
    alternateName: ['AllText', 'אולטקסט', 'AllText Advanced Office Services Ltd.'],
    url: SITE_ORIGIN,
    logo: `${SITE_ORIGIN}/assets/logo-navy.png`,
    image: `${SITE_ORIGIN}/assets/og-share.svg`,
    foundingDate: '2006',
    taxID: '514503713',
    identifier: {
      '@type': 'PropertyValue',
      name: 'Israeli Company Registration Number (H.P.)',
      value: '514503713'
    },
    description:
      data.lang === 'he'
        ? 'חברת תרגום מסמכים, מתורגמנות, הקלטה, תמלול, הקלדה והנגשה הפועלת מאז 2006 עבור משרדי ממשלה, גופים ציבוריים, משרדי עורכי דין וחברות בינלאומיות ב-40+ שפות.'
        : 'Israeli document translation, simultaneous interpreting, recording, transcription, typing, and accessibility firm serving public-sector bodies, law firms, and international enterprises in 40+ languages since 2006.',
    telephone: '+972-72-211-1102',
    faxNumber: '+972-3-571-5725',
    email: 'office@alltext.co.il',
    address: {
      '@type': 'PostalAddress',
      streetAddress: data.lang === 'he' ? 'רחוב דרויאנוב 5' : '5 Druyanov St.',
      addressLocality: data.lang === 'he' ? 'תל אביב-יפו' : 'Tel Aviv',
      postalCode: '63143',
      addressCountry: 'IL'
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '08:30',
        closes: '18:00'
      }
    ],
    knowsLanguage: ['he', 'en', 'ar', 'ru', 'fr', 'es', 'de', 'it', 'am', 'zh', 'ja'],
    areaServed: [
      { '@type': 'Country', name: 'Israel' },
      { '@type': 'Place', name: 'Worldwide' }
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+972-72-211-1102',
        email: 'office@alltext.co.il',
        contactType: 'customer service',
        availableLanguage: ['Hebrew', 'English']
      }
    ]
  };

  const navMatch = [...data.nav, ...data.legalNav].find((item) => item.key === pageKey);
  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: data.ui.homeBreadcrumb,
      item: `${SITE_ORIGIN}${data.lang === 'he' ? '/' : '/en/'}`
    }
  ];

  if (pageKey !== 'home' && navMatch) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: navMatch.label,
      item: currentUrl
    });
  }

  const webPageSchema = {
    '@type': 'WebPage',
    '@id': `${currentUrl}#webpage`,
    url: currentUrl,
    name: pageMeta.metaTitle,
    description: pageMeta.metaDescription,
    inLanguage: data.lang,
    about: { '@id': orgId },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems
    }
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organizationSchema, webPageSchema, ...extraSchemas]
  };
}

export function renderBreadcrumb(data, currentLabel) {
  const homePath = data.lang === 'he' ? '/' : '/en/';
  return `<nav class="breadcrumb" aria-label="${data.lang === 'he' ? 'פירורי לחם' : 'Breadcrumb'}">
    <ol>
      <li><a href="${homePath}">${escapeHtml(data.ui.homeBreadcrumb)}</a></li>
      <li aria-current="page">${escapeHtml(currentLabel)}</li>
    </ol>
  </nav>`;
}

export function renderLayout({
  data,
  pageKey,
  pageMeta,
  hePath,
  enPath,
  bodyHtml,
  extraSchemas = [],
  noIndex = false
}) {
  const currentPath = data.lang === 'he' ? hePath : enPath;
  const altPath = data.lang === 'he' ? enPath : hePath;
  const altLang = data.lang === 'he' ? 'en' : 'he';
  const homePath = data.lang === 'he' ? '/' : '/en/';

  const schemaJson = JSON.stringify(
    buildSchemaGraph({ data, pageKey, pageMeta, hePath, enPath, extraSchemas })
  );

  const desktopNavItems = data.nav
    .map((item) => {
      const currentAttr = item.key === pageKey ? ' aria-current="page"' : '';
      return `<li><a class="nav-link" href="${item.path}"${currentAttr}>${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n            ');

  const contactPath = data.lang === 'he' ? '/contact/' : '/en/contact/';
  const a11yStatementPath = data.lang === 'he' ? '/accessibility/' : '/en/accessibility/';
  const a11y = data.ui.a11y;

  return `<!DOCTYPE html>
<html lang="${data.lang}" dir="${data.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(pageMeta.metaTitle)}</title>
  <meta name="description" content="${escapeHtml(pageMeta.metaDescription)}">
  ${noIndex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">'}
  <link rel="canonical" href="${SITE_ORIGIN}${currentPath}">
  <link rel="alternate" hreflang="he" href="${SITE_ORIGIN}${hePath}">
  <link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${enPath}">
  <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${hePath}">

  <!-- Favicons -->
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">

  <!-- Open Graph / Social Share -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AllText">
  <meta property="og:title" content="${escapeHtml(pageMeta.metaTitle)}">
  <meta property="og:description" content="${escapeHtml(pageMeta.metaDescription)}">
  <meta property="og:url" content="${SITE_ORIGIN}${currentPath}">
  <meta property="og:image" content="${SITE_ORIGIN}/assets/og-share.svg">
  <meta property="og:locale" content="${data.locale}">
  <meta property="og:locale:alternate" content="${data.lang === 'he' ? 'en_US' : 'he_IL'}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#ffffff">

  <!-- Modern Typography (Heebo & Inter with instant system fallbacks) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/styles.css">

  <!-- Restore saved accessibility preferences before paint (zero FOUC) -->
  <script>
    (function () {
      try {
        var raw = localStorage.getItem('alltext_a11y_v1');
        if (!raw) return;
        var st = JSON.parse(raw);
        var root = document.documentElement;
        if (st.fontScale && st.fontScale !== 100) {
          root.style.fontSize = st.fontScale + '%';
        }
        var flags = ['contrast-dark', 'contrast-light', 'grayscale', 'links', 'readable-font', 'headings', 'stop-motion', 'big-cursor'];
        for (var i = 0; i < flags.length; i++) {
          if (st[flags[i]]) root.classList.add('a11y-' + flags[i]);
        }
      } catch (e) {}
    })();
  </script>

  <!-- Structured Data (Schema.org JSON-LD for Google & AI Search) -->
  <script type="application/ld+json">${schemaJson}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">${escapeHtml(data.ui.skipToContent)}</a>

  <!-- Top Institutional & Direct Contact Bar -->
  <div class="utility-bar">
    <div class="container utility-bar__inner">
      <span class="utility-badge"><span class="live-pulse" aria-hidden="true"></span> ${icons.shield} ${escapeHtml(data.ui.utilityBadge)}</span>
      <div class="utility-bar__contacts">
        <a href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
        <a href="mailto:${data.contact.email}">${icons.mail} <span class="ltr-text">${escapeHtml(data.contact.email)}</span></a>
      </div>
    </div>
  </div>

  <!-- Main Header (Crisp Light surface showcasing logo-navy.png in Orange & Dark Blue) -->
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand-logo" href="${homePath}" aria-label="${escapeHtml(data.siteName)} — ${escapeHtml(data.ui.homeBreadcrumb)}">
        <img class="brand-logo__img" src="/assets/logo-navy.png" width="176" height="50" alt="${escapeHtml(data.ui.logoAlt)}">
      </a>

      <nav class="main-nav" aria-label="${escapeHtml(data.ui.menuAria)}">
        <ul class="nav-list">
          ${desktopNavItems}
        </ul>
      </nav>

      <div class="header-actions">
        <a class="lang-switch" href="${altPath}" lang="${altLang}" hreflang="${altLang}" aria-label="${escapeHtml(data.ui.switchLangAria)}">
          ${icons.globe}
          <span>${escapeHtml(data.ui.switchLangLabel)}</span>
        </a>
        <a class="btn btn--gold btn--sm header-cta-desktop" href="${contactPath}">
          ${escapeHtml(data.ui.contactCta)}
        </a>
        <button
          type="button"
          class="menu-toggle"
          data-menu-toggle
          aria-expanded="false"
          aria-controls="mobile-menu"
        >
          ${icons.menu}
          <span>${escapeHtml(data.ui.menuButton)}</span>
        </button>
      </div>
    </div>

    <!-- Mobile Dropdown Navigation -->
    <div id="mobile-menu" class="mobile-menu">
      <nav aria-label="${escapeHtml(data.ui.menuAria)}">
        <ul class="mobile-nav-list">
          ${desktopNavItems}
        </ul>
      </nav>
      <div class="mobile-menu__actions">
        <a class="btn btn--gold btn--sm mobile-menu__quote" href="${contactPath}">${escapeHtml(data.ui.contactCta)} ${icons.arrowRight}</a>
        <a class="btn btn--outline btn--sm" href="${data.contact.phoneHref}">${icons.phone} <span>${escapeHtml(data.ui.callShort)}</span></a>
        <a class="btn btn--whatsapp btn--sm" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span>${escapeHtml(data.ui.whatsappShort)}</span></a>
      </div>
    </div>

    <!-- Glowing Scroll Progress Beam -->
    <div class="scroll-progress" aria-hidden="true">
      <div class="scroll-progress__bar" data-scroll-progress></div>
    </div>
  </header>

  <main id="main-content" tabindex="-1">
${bodyHtml}
  </main>

  <!-- Site Footer (Light Airy Surface with Dark Blue & Orange Accents) -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand-logo" href="${homePath}" style="margin-bottom: 0.9rem;">
            <img class="brand-logo__img brand-logo__img--footer" src="/assets/logo-navy.png" width="160" height="45" alt="${escapeHtml(data.ui.logoAlt)}">
          </a>
          <p style="margin-bottom: 0.5rem; color: var(--color-ink-900); font-weight: 700; font-size: 0.95rem;">
            ${escapeHtml(data.legalName)}
          </p>
          <p style="max-width: 26rem; color: var(--color-ink-700); font-size: 0.95rem;">
            ${
              data.lang === 'he'
                ? 'שירותי תרגום מסמכים, מתורגמנות, הקלטה, תמלול, הקלדה והנגשה למשרדי ממשלה, מוסדות ציבור, משרדי עורכי דין וחברות בינלאומיות מאז 2006.'
                : 'Document translation, simultaneous interpreting, recording, transcription, typing, and accessibility services for Israeli government bodies, law firms, and global clients since 2006.'
            }
          </p>
        </div>

        <div>
          <h2>${escapeHtml(data.ui.footerNavTitle)}</h2>
          <ul class="footer-links">
            ${data.nav
              .map((item) => `<li><a href="${item.path}">${escapeHtml(item.label)}</a></li>`)
              .join('\n            ')}
          </ul>
        </div>

        <div>
          <h2>${escapeHtml(data.ui.footerContactTitle)}</h2>
          <ul class="footer-links">
            <li><a href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a></li>
            <li><a href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span>${escapeHtml(data.contact.whatsappDisplay)}</span></a></li>
            <li><a href="mailto:${data.contact.email}">${icons.mail} <span class="ltr-text">${escapeHtml(data.contact.email)}</span></a></li>
            <li><span>${icons.mapPin} ${escapeHtml(data.contact.address)}</span></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p style="margin: 0;">© <span data-current-year>2026</span> ${escapeHtml(data.ui.copyrightSuffix)}</p>
        <ul class="footer-legal-links" aria-label="${escapeHtml(data.ui.footerLegalTitle)}">
          ${data.legalNav
            .map((item) => `<li><a href="${item.path}">${escapeHtml(item.label)}</a></li>`)
            .join('\n          ')}
          <li><a href="${altPath}" lang="${altLang}" hreflang="${altLang}">${escapeHtml(data.ui.switchLangLabel)}</a></li>
        </ul>
      </div>
    </div>
  </footer>

  <!-- Mobile Sticky Call & WhatsApp Bar -->
  <div class="mobile-dock" role="region" aria-label="${data.lang === 'he' ? 'יצירת קשר מהירה בנייד' : 'Mobile quick contact'}">
    <a class="btn btn--navy btn--sm" href="${data.contact.phoneHref}">${icons.phone} <span>${escapeHtml(data.ui.callShort)}</span></a>
    <a class="btn btn--whatsapp btn--sm" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span>${escapeHtml(data.ui.whatsappShort)}</span></a>
  </div>

  <!-- Accessibility Toolbar Widget (IS 5568 / WCAG 2.1 AA) -->
  <div class="a11y-widget" data-a11y-widget>
    <button
      type="button"
      class="a11y-toggle"
      data-a11y-toggle
      aria-expanded="false"
      aria-controls="a11y-panel"
      aria-label="${escapeHtml(a11y.buttonAria)}"
      title="${escapeHtml(a11y.buttonAria)}"
    >
      ${icons.accessibility}
      <span class="a11y-toggle__label">${escapeHtml(a11y.buttonLabel)}</span>
      <span class="a11y-toggle__dot" data-a11y-indicator hidden aria-hidden="true"></span>
    </button>

    <div
      id="a11y-panel"
      class="a11y-panel"
      data-a11y-panel
      role="dialog"
      aria-labelledby="a11y-panel-title"
      hidden
    >
      <div class="a11y-panel__header">
        <h2 id="a11y-panel-title" class="a11y-panel__title">
          ${icons.accessibility}
          <span>${escapeHtml(a11y.panelTitle)}</span>
        </h2>
        <button
          type="button"
          class="a11y-panel__close"
          data-a11y-close
          aria-label="${escapeHtml(a11y.closeAria)}"
        >
          ${icons.close}
        </button>
      </div>

      <div class="a11y-panel__body">
        <!-- Font Scale Controls -->
        <div class="a11y-fontsize" role="group" aria-label="${escapeHtml(a11y.fontSizeLabel)}">
          <span class="a11y-fontsize__label">${escapeHtml(a11y.fontSizeLabel)}: <strong data-a11y-font-readout>100%</strong></span>
          <div class="a11y-fontsize__btns">
            <button type="button" class="a11y-step-btn" data-a11y-font="decrease" aria-label="${escapeHtml(a11y.fontDecrease)}">A−</button>
            <button type="button" class="a11y-step-btn" data-a11y-font="increase" aria-label="${escapeHtml(a11y.fontIncrease)}">A+</button>
          </div>
        </div>

        <!-- Toggle Grid -->
        <div class="a11y-grid">
          <button type="button" class="a11y-option" data-a11y-option="contrast-dark" aria-pressed="false">
            <span>${escapeHtml(a11y.contrastDark)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="contrast-light" aria-pressed="false">
            <span>${escapeHtml(a11y.contrastLight)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="grayscale" aria-pressed="false">
            <span>${escapeHtml(a11y.grayscale)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="links" aria-pressed="false">
            <span>${escapeHtml(a11y.highlightLinks)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="readable-font" aria-pressed="false">
            <span>${escapeHtml(a11y.readableFont)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="headings" aria-pressed="false">
            <span>${escapeHtml(a11y.highlightHeadings)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="stop-motion" aria-pressed="false">
            <span>${escapeHtml(a11y.stopMotion)}</span>
          </button>
          <button type="button" class="a11y-option" data-a11y-option="big-cursor" aria-pressed="false">
            <span>${escapeHtml(a11y.bigCursor)}</span>
          </button>
        </div>

        <div class="a11y-panel__footer">
          <button type="button" class="a11y-reset-btn" data-a11y-reset data-reset-msg="${escapeHtml(a11y.resetAnnounce)}">
            ${icons.reset}
            <span>${escapeHtml(a11y.reset)}</span>
          </button>
          <a class="a11y-statement-link" href="${a11yStatementPath}">${escapeHtml(a11y.statementLink)}</a>
        </div>

        <div class="sr-only" data-a11y-live aria-live="polite"></div>
      </div>
    </div>
  </div>

  <script src="/assets/main.js" defer></script>
</body>
</html>
`;
}
