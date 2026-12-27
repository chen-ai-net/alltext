import { icons } from '../data/icons.mjs';
import { escapeHtml, renderBreadcrumb } from './layout.mjs';

const FEATURED_CLIENT_SLUGS = [
  'pmo',
  'mod',
  'mfa',
  'moj',
  'idf',
  'police',
  'tax',
  'btl',
  'iaa',
  'tau',
  'tlv',
  'jerusalem'
];

function formatIndex(idx) {
  return String(idx + 1).padStart(2, '0');
}

function renderCtaBanner(data, title, text) {
  const contactPath = data.lang === 'he' ? '/contact/' : '/en/contact/';
  return `
  <section class="section section--cta">
    <div class="container">
      <div class="cta-banner dark-surface">
        <div class="cta-banner__copy">
          <h2>${escapeHtml(title)}</h2>
          <p>${escapeHtml(text)}</p>
        </div>
        <div class="cta-banner__actions">
          <a class="btn btn--gold" href="${contactPath}">${escapeHtml(data.ui.contactCta)} ${icons.arrowRight}</a>
          <a class="btn btn--whatsapp" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span>${escapeHtml(data.ui.whatsappCta)}</span></a>
          <a class="btn btn--outline-light" href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderHomePage(data) {
  const p = data.pages.home;
  const servicesPath = data.lang === 'he' ? '/services/' : '/en/services/';
  const clientsPath = data.lang === 'he' ? '/clients/' : '/en/clients/';
  const contactPath = data.lang === 'he' ? '/contact/' : '/en/contact/';

  const clientLogosMap = new Map(
    (data.pages.clients.clientLogos || []).map((item) => [item.slug, item])
  );
  const featuredLogos = FEATURED_CLIENT_SLUGS.map((slug) => clientLogosMap.get(slug)).filter(Boolean);

  return `
  <!-- 1. Editorial Split Hero + Gallery-Framed Hands Stage + Integrated Architectural Stats -->
  <section class="hero">
    <div class="container">
      <div class="hero__header">
        <div class="hero__headline">
          <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
          <h1>
            <span class="hero__h1-lead">${escapeHtml(p.h1Lead)}</span>
            <span class="hero__h1-accent">${escapeHtml(p.h1Accent)}</span>
          </h1>
          <div class="hero__trust-note">
            ${p.heroTrust
              .map((t) => `<span class="hero__trust-item">${icons.check} ${escapeHtml(t)}</span>`)
              .join('\n            ')}
          </div>
        </div>

        <div class="hero__summary">
          <p class="lead hero__lead">${escapeHtml(p.heroSentence)}</p>
          <div class="hero__actions">
            <a class="btn btn--primary" href="${contactPath}">${escapeHtml(data.ui.contactCta)} ${icons.arrowRight}</a>
            <a class="btn btn--whatsapp" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span>${escapeHtml(data.ui.whatsappCta)}</span></a>
            <a class="btn btn--outline" href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
          </div>
        </div>
      </div>

      <!-- Gallery-Framed Panoramic Hands Photograph + Docked 4-Stat Base (Zero Overlap) -->
      <div class="hero-stage">
        <div class="hero-stage__card">
          <div class="hero-showcase__frame">
            <img
              class="hero-showcase__img"
              src="/assets/hands.jpg"
              width="2000"
              height="696"
              fetchpriority="high"
              decoding="sync"
              alt="${escapeHtml(p.heroAlt)}"
            >
            <div class="hero-showcase__glaze" aria-hidden="true"></div>
            <div class="hero-showcase__badge">
              <span class="hero-showcase__badge-dot" aria-hidden="true"></span>
              <strong>${escapeHtml(p.heroVisualBadge)}</strong>
              <span class="hero-showcase__badge-sep" aria-hidden="true">·</span>
              <span>${escapeHtml(p.heroVisualCaption)}</span>
            </div>
          </div>

          <div class="hero-stats" aria-label="${data.lang === 'he' ? 'נתונים בולטים' : 'Key company figures'}">
            ${p.stats
              .map(
                (s) => `<div class="stat-item">
              <span class="stat-item__value">${escapeHtml(s.value)}</span>
              <span class="stat-item__label">${escapeHtml(s.label)}</span>
            </div>`
              )
              .join('\n            ')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 2. Services Bento Grid (5 Cards: 2 Flagship 50% Cards + 3 Specialized 33.3% Cards — Zero Empty Holes) -->
  <section class="section">
    <div class="container">
      <div class="section-header-row">
        <div class="section-header">
          <span class="eyebrow">${escapeHtml(p.servicesSection.eyebrow)}</span>
          <h2>${escapeHtml(p.servicesSection.title)}</h2>
          <p class="lead">${escapeHtml(p.servicesSection.lead)}</p>
        </div>
        <div class="section-header-row__action">
          <a class="btn btn--outline btn--sm" href="${servicesPath}">${escapeHtml(p.servicesSection.viewAllLabel)} ${icons.arrowRight}</a>
        </div>
      </div>

      <div class="services-bento">
        ${data.servicesList
          .map(
            (srv, idx) => `<article class="card${idx < 2 ? ' card--featured' : ''}">
          <div class="card__top">
            <div class="card__icon">${icons[srv.icon]}</div>
            <span class="card__num" aria-hidden="true">${formatIndex(idx)}</span>
          </div>
          <h3>${escapeHtml(srv.title)}</h3>
          <p>${escapeHtml(srv.shortDesc)}</p>
          <ul class="card__tags" aria-label="${data.lang === 'he' ? 'מאפיינים עיקריים' : 'Key capabilities'}">
            ${srv.tags
              .slice(0, 3)
              .map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`)
              .join('')}
          </ul>
          <a class="card__link" href="${servicesPath}#${srv.id}">
            <span>${data.lang === 'he' ? `מידע נוסף על ${srv.title}` : `Learn about ${srv.title}`}</span>
            ${icons.arrowRight}
          </a>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <!-- 3. Institutional Trust: Sectors + Curated 12-Emblem Showcase -->
  <section class="section section--alt">
    <div class="container">
      <div class="section-header-row">
        <div class="section-header">
          <span class="eyebrow">${escapeHtml(p.clientsSection.eyebrow)}</span>
          <h2>${escapeHtml(p.clientsSection.title)}</h2>
          <p class="lead">${escapeHtml(p.clientsSection.lead)}</p>
        </div>
        <div class="section-header-row__action">
          <a class="btn btn--outline btn--sm" href="${clientsPath}">${escapeHtml(p.clientsSection.moreLabel)} ${icons.arrowRight}</a>
        </div>
      </div>

      <div class="clients-strip">
        ${p.clientsSection.sectors
          .map(
            (sec) => `<div class="client-badge">
          <span class="client-badge__icon">${icons[sec.icon]}</span>
          <span>${escapeHtml(sec.name)}</span>
        </div>`
          )
          .join('\n        ')}
      </div>

      <ul class="home-logos-grid" aria-label="${escapeHtml(data.pages.clients.logosTitle)}">
        ${featuredLogos
          .map(
            (logo) => `<li class="client-logo-card client-logo-card--compact">
          <div class="client-logo-card__img-wrap">
            <img
              src="/assets/clients/${logo.slug}.png"
              width="140"
              height="72"
              loading="lazy"
              decoding="async"
              alt="${escapeHtml(data.lang === 'he' ? `לוגו ${logo.name}` : `${logo.name} logo`)}"
            >
          </div>
          <span class="client-logo-card__name">${escapeHtml(logo.name)}</span>
        </li>`
          )
          .join('\n        ')}
      </ul>
    </div>
  </section>

  <!-- 4. Why AllText (3 Balanced Pillars) -->
  <section class="section">
    <div class="container">
      <div class="section-header">
        <span class="eyebrow">${escapeHtml(p.whySection.eyebrow)}</span>
        <h2>${escapeHtml(p.whySection.title)}</h2>
      </div>
      <div class="grid-3">
        ${p.whySection.pillars
          .map(
            (pillar, idx) => `<article class="card">
          <div class="card__top">
            <div class="card__icon">${icons[pillar.icon]}</div>
            <span class="card__num" aria-hidden="true">${formatIndex(idx)}</span>
          </div>
          <h3>${escapeHtml(pillar.title)}</h3>
          <p class="card__body-last">${escapeHtml(pillar.text)}</p>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <!-- 5. Direct Contact CTA -->
  ${renderCtaBanner(data, p.bottomCta.title, p.bottomCta.text)}
`;
}

export function renderAboutPage(data) {
  const p = data.pages.about;
  const navLabel = data.nav.find((n) => n.key === 'about').label;

  return `
  <section class="page-hero">
    <div class="container page-hero__inner">
      ${renderBreadcrumb(data, navLabel)}
      <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="lead">${escapeHtml(p.lead)}</p>
    </div>
  </section>

  <!-- Company Story + Institutional Credential Card -->
  <section class="section">
    <div class="container story-grid">
      <div class="prose prose--flush">
        <h2>${escapeHtml(p.storyTitle)}</h2>
        ${p.storyParagraphs.map((para) => `<p>${escapeHtml(para)}</p>`).join('\n        ')}
      </div>
      <aside class="about-highlight-card">
        <span class="eyebrow">${escapeHtml(p.storyCardEyebrow)}</span>
        <h3>${escapeHtml(p.storyCardTitle)}</h3>
        <ul class="about-highlight-list">
          ${p.storyHighlights
            .map(
              (item) => `<li>
            <span class="about-highlight-list__icon">${icons.check}</span>
            <div>
              <strong>${escapeHtml(item.label)}</strong>
              <p>${escapeHtml(item.text)}</p>
            </div>
          </li>`
            )
            .join('\n          ')}
        </ul>
      </aside>
    </div>
  </section>

  <!-- Milestones Horizontal 4-Step Grid -->
  <section class="section section--alt">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.timelineTitle)}</h2>
        <p class="lead">${escapeHtml(p.timelineNote)}</p>
      </div>
      <ol class="timeline">
        ${p.milestones
          .map(
            (m) => `<li class="timeline__item">
          <span class="timeline__year">${escapeHtml(m.year)}</span>
          <h3>${escapeHtml(m.title)}</h3>
          <p class="card__body-last">${escapeHtml(m.text)}</p>
        </li>`
          )
          .join('\n        ')}
      </ol>
    </div>
  </section>

  <!-- Team & Governance Structure -->
  <section class="section">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.teamTitle)}</h2>
        <p class="lead">${escapeHtml(p.teamLead)}</p>
      </div>
      <div class="grid-3">
        ${p.teamRoles
          .map(
            (role, idx) => `<article class="card">
          <div class="card__top">
            <span class="card__step-pill" aria-hidden="true">${formatIndex(idx)}</span>
          </div>
          <h3>${escapeHtml(role.title)}</h3>
          <p class="card__body-last">${escapeHtml(role.text)}</p>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <!-- Core Values -->
  <section class="section section--alt">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.valuesTitle)}</h2>
      </div>
      <div class="grid-3">
        ${p.values
          .map(
            (val) => `<article class="card">
          <div class="card__top">
            <div class="card__icon">${icons[val.icon]}</div>
          </div>
          <h3>${escapeHtml(val.title)}</h3>
          <p class="card__body-last">${escapeHtml(val.text)}</p>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  ${renderCtaBanner(data, data.pages.home.bottomCta.title, data.pages.home.bottomCta.text)}
`;
}

export function renderServicesPage(data) {
  const p = data.pages.services;
  const navLabel = data.nav.find((n) => n.key === 'services').label;
  const contactPath = data.lang === 'he' ? '/contact/' : '/en/contact/';

  return `
  <section class="page-hero">
    <div class="container page-hero__inner">
      ${renderBreadcrumb(data, navLabel)}
      <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="lead">${escapeHtml(p.lead)}</p>

      <nav class="services-jump" aria-label="${data.lang === 'he' ? 'מעבר מהיר לשירות' : 'Jump to service'}">
        ${data.servicesList
          .map(
            (srv, idx) => `<a class="services-jump__pill" href="#${srv.id}">
          <span class="services-jump__num" aria-hidden="true">${formatIndex(idx)}</span>
          <span>${escapeHtml(srv.title)}</span>
        </a>`
          )
          .join('\n        ')}
      </nav>
    </div>
  </section>

  <!-- All Services in Structured 2-Column Editorial Blocks -->
  <section class="section">
    <div class="container service-detail-list">
      ${data.servicesList
        .map(
          (srv, idx) => `<article id="${srv.id}" class="service-block">
        <div class="service-block__grid">
          <div class="service-block__meta">
            <div class="service-block__icon-row">
              <div class="card__icon card__icon--flush">${icons[srv.icon]}</div>
              <span class="card__num" aria-hidden="true">${formatIndex(idx)}</span>
            </div>
            <h2>${escapeHtml(srv.title)}</h2>
          </div>
          <div class="service-block__content">
            <p class="service-block__desc">${escapeHtml(srv.fullDesc)}</p>
            <ul class="service-block__tags" aria-label="${data.lang === 'he' ? 'מאפייני השירות' : 'Service capabilities'}">
              ${srv.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </article>`
        )
        .join('\n      ')}
    </div>
  </section>

  <!-- FAQ Section in Balanced Sticky 2-Column Split -->
  <section class="section section--alt">
    <div class="container faq-layout">
      <div class="faq-layout__intro">
        <span class="eyebrow">FAQ</span>
        <h2>${escapeHtml(p.faqTitle)}</h2>
        <p class="lead">${escapeHtml(p.faqLead)}</p>
        <a class="btn btn--primary" href="${contactPath}">${escapeHtml(data.ui.contactCta)} ${icons.arrowRight}</a>
      </div>

      <div class="faq-list">
        ${p.faqs
          .map(
            (faq, idx) => `<details class="faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escapeHtml(faq.q)}</summary>
          <div class="faq-item__answer">
            <p>${escapeHtml(faq.a)}</p>
          </div>
        </details>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  ${renderCtaBanner(data, data.pages.home.bottomCta.title, data.pages.home.bottomCta.text)}
`;
}

export function renderClientsPage(data) {
  const p = data.pages.clients;
  const navLabel = data.nav.find((n) => n.key === 'clients').label;

  return `
  <section class="page-hero">
    <div class="container page-hero__inner">
      ${renderBreadcrumb(data, navLabel)}
      <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="lead">${escapeHtml(p.lead)}</p>
    </div>
  </section>

  <!-- Client Logos Grid (24 Major Institutions — 2/3/4/6 Grid) -->
  <section class="section">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.logosTitle)}</h2>
        <p class="lead">${escapeHtml(p.logosLead)}</p>
      </div>
      <ul class="client-logos-grid" aria-label="${escapeHtml(p.logosTitle)}">
        ${p.clientLogos
          .map(
            (logo) => `<li class="client-logo-card">
          <div class="client-logo-card__img-wrap">
            <img
              src="/assets/clients/${logo.slug}.png"
              width="160"
              height="84"
              loading="lazy"
              decoding="async"
              alt="${escapeHtml(data.lang === 'he' ? `לוגו ${logo.name}` : `${logo.name} logo`)}"
            >
          </div>
          <span class="client-logo-card__name">${escapeHtml(logo.name)}</span>
        </li>`
          )
          .join('\n        ')}
      </ul>
    </div>
  </section>

  <!-- Client Sectors -->
  <section class="section section--alt">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.sectorsTitle)}</h2>
        <p class="lead">${escapeHtml(p.sectorsNote)}</p>
      </div>
      <div class="grid-2">
        ${p.sectors
          .map(
            (s) => `<article class="card">
          <div class="card__top">
            <div class="card__icon">${icons[s.icon]}</div>
          </div>
          <h3>${escapeHtml(s.title)}</h3>
          <p class="card__body-last">${escapeHtml(s.text)}</p>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <!-- Selected Projects -->
  <section class="section">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.projectsTitle)}</h2>
        <p class="lead">${escapeHtml(p.projectsLead)}</p>
      </div>
      <div class="grid-2">
        ${p.projects
          .map(
            (proj) => `<article class="card">
          <div class="card__top">
            <span class="eyebrow eyebrow--compact">${escapeHtml(proj.sector)}</span>
          </div>
          <h3>${escapeHtml(proj.title)}</h3>
          <p class="card__body-last">${escapeHtml(proj.text)}</p>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <!-- Public Sector & Procurement Dossier + Dedicated Tender Contact -->
  <section class="section section--alt" id="public-sector">
    <div class="container">
      <div class="dossier-box">
        <div class="dossier-box__header">
          <span class="eyebrow">${escapeHtml(p.dossier.eyebrow)}</span>
          <h2>${escapeHtml(p.dossier.title)}</h2>
          <p class="lead">${escapeHtml(p.dossier.lead)}</p>
        </div>

        <dl class="dl-grid">
          ${p.dossier.fields
            .map(
              (f) => `<div class="dl-item">
            <dt>${escapeHtml(f.label)}</dt>
            <dd>${escapeHtml(f.value)}</dd>
          </div>`
            )
            .join('\n          ')}
        </dl>

        <div class="dossier-box__footer">
          <div>
            <h3>${escapeHtml(p.dossier.tenderContactTitle)}</h3>
            <p class="card__body-last"><strong>${escapeHtml(p.dossier.tenderContactRole)}</strong> — ${escapeHtml(p.dossier.tenderContactNote)}</p>
          </div>
          <div class="dossier-actions">
            <a class="btn btn--navy btn--sm" href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
            <a class="btn btn--outline btn--sm" href="mailto:${data.contact.email}">${icons.mail} <span class="ltr-text">${escapeHtml(data.contact.email)}</span></a>
          </div>
        </div>
      </div>
    </div>
  </section>
`;
}

export function renderContactPage(data) {
  const p = data.pages.contact;
  const navLabel = data.nav.find((n) => n.key === 'contact').label;

  return `
  <section class="page-hero">
    <div class="container page-hero__inner">
      ${renderBreadcrumb(data, navLabel)}
      <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="lead">${escapeHtml(p.lead)}</p>
    </div>
  </section>

  <section class="section">
    <div class="container contact-layout">
      <!-- Direct Contact Channels -->
      <div>
        <h2>${escapeHtml(p.detailsTitle)}</h2>
        <ul class="contact-list">
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.phone}</span>
            <div>
              <strong>${escapeHtml(p.labels.phone)}</strong>
              <a class="contact-list__primary" href="${data.contact.phoneHref}"><span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
              <div class="contact-list__sub">
                ${escapeHtml(p.labels.directPhone)}: <a href="${data.contact.directPhoneHref}"><span class="ltr-text">${escapeHtml(data.contact.directPhoneDisplay)}</span></a> · ${data.lang === 'he' ? 'פקס' : 'Fax'}: <span class="ltr-text">${escapeHtml(data.contact.faxDisplay)}</span>
              </div>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.whatsapp}</span>
            <div>
              <strong>${escapeHtml(p.labels.whatsapp)}</strong>
              <a class="contact-list__primary" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.contact.whatsappDisplay)}</a>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.mail}</span>
            <div>
              <strong>${escapeHtml(p.labels.email)}</strong>
              <a class="contact-list__primary" href="mailto:${data.contact.email}"><span class="ltr-text">${escapeHtml(data.contact.email)}</span></a>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.mapPin}</span>
            <div>
              <strong>${escapeHtml(p.labels.address)}</strong>
              <span class="contact-list__text">${escapeHtml(data.contact.address)}</span>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.clock}</span>
            <div>
              <strong>${escapeHtml(p.labels.hours)}</strong>
              <span class="contact-list__text">${escapeHtml(data.contact.hours)}</span>
            </div>
          </li>
        </ul>
      </div>

      <!-- Direct Quote Action Box & Office Map -->
      <div class="contact-side">
        <div class="form-card">
          <h2>${escapeHtml(p.quickQuote.title)}</h2>
          <p class="form-card__subtitle">${escapeHtml(p.quickQuote.subtitle)}</p>

          <div class="quote-actions">
            <a class="btn btn--primary btn--block" href="mailto:${data.contact.email}">
              ${icons.mail}
              <span>${escapeHtml(p.quickQuote.emailCta)}</span>
            </a>
            <a class="btn btn--whatsapp btn--block" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">
              ${icons.whatsapp}
              <span>${escapeHtml(p.quickQuote.whatsappCta)}</span>
            </a>
            <a class="btn btn--outline btn--block" href="${data.contact.phoneHref}">
              ${icons.phone}
              <span>${escapeHtml(p.quickQuote.callCta)}</span>
            </a>
          </div>

          <div class="quote-tips">
            <h3>${escapeHtml(p.quickQuote.tipsTitle)}</h3>
            <ul class="quote-tips__list">
              ${p.quickQuote.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('\n              ')}
            </ul>
          </div>
        </div>

        <!-- Office Location Card -->
        <div class="map-card">
          <div>
            <h3>${escapeHtml(p.mapCard.title)}</h3>
            <p>${escapeHtml(p.mapCard.text)}</p>
            <a class="btn btn--outline btn--sm" href="${data.contact.mapsUrl}" target="_blank" rel="noopener noreferrer">
              ${icons.mapPin}
              <span>${escapeHtml(p.mapCard.linkLabel)}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
`;
}

export function renderLegalPage(data, pageKey) {
  const p = data.pages[pageKey];
  const navLabel = data.legalNav.find((n) => n.key === pageKey).label;

  return `
  <section class="page-hero">
    <div class="container page-hero__inner">
      ${renderBreadcrumb(data, navLabel)}
      <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
      <h1>${escapeHtml(p.h1)}</h1>
      <p class="lead">${escapeHtml(p.lead)}</p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="legal-sheet prose">
        ${p.legalDraftNotice ? `<div class="notice-box">${escapeHtml(p.legalDraftNotice)}</div>` : ''}
        ${p.sections
          .map((sec) => {
            const paragraphs = (sec.body || []).map((b) => `<p>${escapeHtml(b)}</p>`).join('\n        ');
            const listHtml = sec.list
              ? `<ul>\n          ${sec.list.map((li) => `<li>${escapeHtml(li)}</li>`).join('\n          ')}\n        </ul>`
              : '';
            return `<h2>${escapeHtml(sec.heading)}</h2>\n        ${paragraphs}\n        ${listHtml}`;
          })
          .join('\n        ')}
      </div>
    </div>
  </section>
`;
}

export function renderNotFoundPage() {
  return `
  <section class="section not-found-section">
    <div class="container not-found-card">
      <span class="eyebrow">404</span>
      <h1>העמוד המבוקש לא נמצא / Page Not Found</h1>
      <p class="lead">
        ייתכן שהקישור שהגעתם ממנו שייך לאתר הישן או שהכתובת הוקלדה באופן שגוי. בחרו לאן להמשיך:
        <br>
        <span lang="en" dir="ltr" class="not-found-en">
          The page you requested may have moved or no longer exists. Return to the AllText homepage:
        </span>
      </p>
      <div class="not-found-actions">
        <a class="btn btn--primary" href="/">חזרה לדף הבית בעברית</a>
        <a class="btn btn--outline" href="/en/" lang="en">Go to English Homepage</a>
        <a class="btn btn--outline" href="/contact/">צור קשר / Contact</a>
      </div>
    </div>
  </section>
`;
}
