import { icons } from '../data/icons.mjs';
import { escapeHtml, renderBreadcrumb } from './layout.mjs';

function renderCtaBanner(data, title, text) {
  const contactPath = data.lang === 'he' ? '/contact/' : '/en/contact/';
  return `
  <section class="section">
    <div class="container">
      <div class="cta-banner dark-surface">
        <div>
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

  return `
  <!-- 1. Editorial Panoramic Hero (Centered Typography + Full-Width Art-Directed Hands Stage + Overlapping Service Dock) -->
  <section class="hero hero--panoramic">
    <div class="container">
      <div class="hero__intro">
        <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
        <h1>
          <span class="hero__h1-lead">${escapeHtml(p.h1Lead)}</span>
          <span class="hero__h1-accent">${escapeHtml(p.h1Accent)}</span>
        </h1>
        <p class="lead hero__lead">${escapeHtml(p.heroSentence)}</p>
        <div class="hero__actions hero__actions--center">
          <a class="btn btn--primary" href="${contactPath}">${escapeHtml(data.ui.contactCta)} ${icons.arrowRight}</a>
          <a class="btn btn--whatsapp" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${icons.whatsapp} <span>${escapeHtml(data.ui.whatsappCta)}</span></a>
          <a class="btn btn--outline" href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
        </div>
        <div class="hero__trust-note hero__trust-note--center">
          ${p.heroTrust
            .map((t) => `<span class="hero__trust-item">${icons.check} ${escapeHtml(t)}</span>`)
            .join('\n          ')}
        </div>
      </div>

      <!-- Art-Directed Panoramic Diverse Hands Showcase + Overlapping 4-Pillar Service Dock -->
      <div class="hero-showcase">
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

        <nav class="hero-dock" aria-label="${data.lang === 'he' ? 'תחומי שירות מרכזיים' : 'Core service pillars'}">
          ${p.heroPillars
            .map(
              (pil) => `<a class="hero-dock__card spotlight-surface" href="${servicesPath}#${pil.anchor}">
            <span class="hero-dock__icon">${icons[pil.icon]}</span>
            <span class="hero-dock__body">
              <strong class="hero-dock__title">${escapeHtml(pil.label)}</strong>
              <span class="hero-dock__sub">${escapeHtml(pil.sub)}</span>
            </span>
            <span class="hero-dock__arrow" aria-hidden="true">${icons.arrowRight}</span>
          </a>`
            )
            .join('\n          ')}
        </nav>
      </div>
    </div>
  </section>

  <!-- 2. Key Figures -->
  <section class="stats-band" aria-label="${data.lang === 'he' ? 'נתונים בולטים' : 'Key company figures'}">
    <div class="container stats-grid">
      ${p.stats
        .map(
          (s) => `<div class="stat-item">
        <span class="stat-item__value">${escapeHtml(s.value)}</span>
        <span class="stat-item__label">${escapeHtml(s.label)}</span>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <!-- 3. Services Cards (6 cards linking to Services page) -->
  <section class="section">
    <div class="container">
      <div class="section-header">
        <span class="eyebrow">${escapeHtml(p.servicesSection.eyebrow)}</span>
        <h2>${escapeHtml(p.servicesSection.title)}</h2>
        <p class="lead">${escapeHtml(p.servicesSection.lead)}</p>
      </div>
      <div class="grid-3">
        ${data.servicesList
          .map(
            (srv) => `<article class="card">
          <div class="card__icon">${icons[srv.icon]}</div>
          <h3>${escapeHtml(srv.title)}</h3>
          <p>${escapeHtml(srv.shortDesc)}</p>
          <a class="card__link" href="${servicesPath}#${srv.id}">
            <span>${data.lang === 'he' ? `מידע נוסף על ${srv.title}` : `Learn about ${srv.title}`}</span>
            ${icons.arrowRight}
          </a>
        </article>`
          )
          .join('\n        ')}
      </div>
      <div style="margin-top: 2rem;">
        <a class="btn btn--outline" href="${servicesPath}">${escapeHtml(p.servicesSection.viewAllLabel)} ${icons.arrowRight}</a>
      </div>
    </div>
  </section>

  <!-- 4. Clients & Sectors Row -->
  <section class="section section--alt">
    <div class="container">
      <div class="section-header">
        <span class="eyebrow">${escapeHtml(p.clientsSection.eyebrow)}</span>
        <h2>${escapeHtml(p.clientsSection.title)}</h2>
        <p class="lead">${escapeHtml(p.clientsSection.lead)}</p>
      </div>
      <div class="clients-strip">
        ${p.clientsSection.sectors
          .map(
            (sec) => `<div class="client-badge">
          ${icons[sec.icon]}
          <span>${escapeHtml(sec.name)}</span>
        </div>`
          )
          .join('\n        ')}
      </div>
      <div style="margin-top: 1.75rem;">
        <a class="btn btn--outline" href="${clientsPath}">${escapeHtml(p.clientsSection.moreLabel)} ${icons.arrowRight}</a>
      </div>
    </div>
  </section>

  <!-- 5. Why AllText (3 Pillars) -->
  <section class="section">
    <div class="container">
      <div class="section-header">
        <span class="eyebrow">${escapeHtml(p.whySection.eyebrow)}</span>
        <h2>${escapeHtml(p.whySection.title)}</h2>
      </div>
      <div class="grid-3">
        ${p.whySection.pillars
          .map(
            (pillar) => `<article class="card">
          <div class="card__icon">${icons[pillar.icon]}</div>
          <h3>${escapeHtml(pillar.title)}</h3>
          <p>${escapeHtml(pillar.text)}</p>
        </article>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <!-- 6. Direct Contact CTA -->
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
      <div class="prose" style="margin-inline: 0;">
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

  <!-- Milestones Timeline -->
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
          <p style="margin-bottom: 0;">${escapeHtml(m.text)}</p>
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
            (role) => `<article class="card">
          <h3>${escapeHtml(role.title)}</h3>
          <p style="margin-bottom: 0;">${escapeHtml(role.text)}</p>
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
          <div class="card__icon">${icons[val.icon]}</div>
          <h3>${escapeHtml(val.title)}</h3>
          <p style="margin-bottom: 0;">${escapeHtml(val.text)}</p>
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
    </div>
  </section>

  <!-- All Services on One Structured Page -->
  <section class="section">
    <div class="container service-detail-list">
      ${data.servicesList
        .map(
          (srv) => `<article id="${srv.id}" class="service-block">
        <div class="service-block__header">
          <div class="card__icon" style="margin-bottom: 0;">${icons[srv.icon]}</div>
          <div>
            <h2 style="margin-bottom: 0.45rem; font-size: 1.45rem;">${escapeHtml(srv.title)}</h2>
            <p style="margin-bottom: 0;">${escapeHtml(srv.fullDesc)}</p>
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

  <!-- FAQ Section (Optimized for Users, Google & AI Chatbots) -->
  <section class="section section--alt">
    <div class="container">
      <div class="section-header">
        <h2>${escapeHtml(p.faqTitle)}</h2>
        <p class="lead">${escapeHtml(p.faqLead)}</p>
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
      <div style="margin-top: 2rem;">
        <a class="btn btn--primary" href="${contactPath}">${escapeHtml(data.ui.contactCta)} ${icons.arrowRight}</a>
      </div>
    </div>
  </section>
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

  <!-- Client Logos Grid (24 Major Institutions — Mobile-First 2/3/4/6 Grid) -->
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
          <div class="card__icon">${icons[s.icon]}</div>
          <h3>${escapeHtml(s.title)}</h3>
          <p style="margin-bottom: 0;">${escapeHtml(s.text)}</p>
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
          <span class="eyebrow" style="align-self: flex-start;">${escapeHtml(proj.sector)}</span>
          <h3>${escapeHtml(proj.title)}</h3>
          <p style="margin-bottom: 0;">${escapeHtml(proj.text)}</p>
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
        <span class="eyebrow">${escapeHtml(p.dossier.eyebrow)}</span>
        <h2>${escapeHtml(p.dossier.title)}</h2>
        <p class="lead">${escapeHtml(p.dossier.lead)}</p>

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

        <hr style="border: 0; border-top: 1px solid var(--color-border); margin-block: 2rem;">

        <h3>${escapeHtml(p.dossier.tenderContactTitle)}</h3>
        <p><strong>${escapeHtml(p.dossier.tenderContactRole)}</strong> — ${escapeHtml(p.dossier.tenderContactNote)}</p>
        <div class="dossier-actions">
          <a class="btn btn--outline" href="${data.contact.phoneHref}">${icons.phone} <span class="ltr-text">${escapeHtml(data.contact.phoneDisplay)}</span></a>
          <a class="btn btn--outline" href="mailto:${data.contact.email}">${icons.mail} <span class="ltr-text">${escapeHtml(data.contact.email)}</span></a>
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
              <strong>${escapeHtml(p.labels.phone)}</strong><br>
              <a href="${data.contact.phoneHref}">${escapeHtml(data.contact.phoneDisplay)}</a>
              <div style="font-size: 0.9rem; color: var(--color-ink-600); margin-top: 0.2rem;">
                ${escapeHtml(p.labels.directPhone)}: <a href="${data.contact.directPhoneHref}">${escapeHtml(data.contact.directPhoneDisplay)}</a> · ${data.lang === 'he' ? 'פקס' : 'Fax'}: ${escapeHtml(data.contact.faxDisplay)}
              </div>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.whatsapp}</span>
            <div>
              <strong>${escapeHtml(p.labels.whatsapp)}</strong><br>
              <a href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.contact.whatsappDisplay)}</a>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.mail}</span>
            <div>
              <strong>${escapeHtml(p.labels.email)}</strong><br>
              <a href="mailto:${data.contact.email}">${escapeHtml(data.contact.email)}</a>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.mapPin}</span>
            <div>
              <strong>${escapeHtml(p.labels.address)}</strong><br>
              <span>${escapeHtml(data.contact.address)}</span>
            </div>
          </li>
          <li class="contact-list__item">
            <span class="contact-list__icon">${icons.clock}</span>
            <div>
              <strong>${escapeHtml(p.labels.hours)}</strong><br>
              <span>${escapeHtml(data.contact.hours)}</span>
            </div>
          </li>
        </ul>
      </div>

      <!-- Direct Quote Action Box & Office Map -->
      <div>
        <div class="form-card">
          <h2>${escapeHtml(p.quickQuote.title)}</h2>
          <p style="color: var(--color-ink-600); margin-bottom: 1.35rem;">${escapeHtml(p.quickQuote.subtitle)}</p>

          <div style="display: grid; gap: 0.75rem; margin-bottom: 1.75rem;">
            <a class="btn btn--primary" href="mailto:${data.contact.email}" style="width: 100%;">
              ${icons.mail}
              <span>${escapeHtml(p.quickQuote.emailCta)}</span>
            </a>
            <a class="btn btn--whatsapp" href="${data.contact.whatsappHref}" target="_blank" rel="noopener noreferrer" style="width: 100%;">
              ${icons.whatsapp}
              <span>${escapeHtml(p.quickQuote.whatsappCta)}</span>
            </a>
            <a class="btn btn--outline" href="${data.contact.phoneHref}" style="width: 100%;">
              ${icons.phone}
              <span>${escapeHtml(p.quickQuote.callCta)}</span>
            </a>
          </div>

          <div style="background-color: var(--color-surface-50); border: 1px solid var(--color-border-subtle); border-radius: var(--radius-sm); padding: 1.15rem 1.25rem;">
            <h3 style="font-size: 1.05rem; margin-bottom: 0.65rem;">${escapeHtml(p.quickQuote.tipsTitle)}</h3>
            <ul style="margin: 0; padding-inline-start: 1.2rem; display: grid; gap: 0.4rem; font-size: 0.95rem; color: var(--color-ink-700);">
              ${p.quickQuote.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('\n              ')}
            </ul>
          </div>
        </div>

        <!-- Office Location Card -->
        <div class="map-card">
          <div>
            <h3 style="margin-bottom: 0.35rem;">${escapeHtml(p.mapCard.title)}</h3>
            <p style="margin-bottom: 0.85rem; color: var(--color-ink-600); font-size: 0.95rem;">${escapeHtml(p.mapCard.text)}</p>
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
    <div class="container prose" style="margin-inline: 0;">
      ${p.legalDraftNotice ? `<div class="notice-box">${escapeHtml(p.legalDraftNotice)}</div>` : ''}
      ${p.sections
        .map((sec) => {
          const paragraphs = (sec.body || []).map((b) => `<p>${escapeHtml(b)}</p>`).join('\n      ');
          const listHtml = sec.list
            ? `<ul>\n        ${sec.list.map((li) => `<li>${escapeHtml(li)}</li>`).join('\n        ')}\n      </ul>`
            : '';
          return `<h2>${escapeHtml(sec.heading)}</h2>\n      ${paragraphs}\n      ${listHtml}`;
        })
        .join('\n      ')}
    </div>
  </section>
`;
}

export function renderNotFoundPage(data) {
  return `
  <section class="section" style="padding-block: 5rem;">
    <div class="container" style="max-width: 44rem; text-align: center;">
      <span class="eyebrow">404</span>
      <h1>העמוד המבוקש לא נמצא / Page Not Found</h1>
      <p class="lead">
        ייתכן שהקישור שהגעתם ממנו שייך לאתר הישן או שהכתובת הוקלדה באופן שגוי. בחרו לאן להמשיך:
        <br>
        <span lang="en" dir="ltr" style="display: inline-block; margin-top: 0.5rem;">
          The page you requested may have moved or no longer exists. Return to the AllText homepage:
        </span>
      </p>
      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; margin-top: 2rem;">
        <a class="btn btn--primary" href="/">חזרה לדף הבית בעברית</a>
        <a class="btn btn--outline" href="/en/" lang="en">Go to English Homepage</a>
        <a class="btn btn--outline" href="/contact/">צור קשר / Contact</a>
      </div>
    </div>
  </section>
`;
}
