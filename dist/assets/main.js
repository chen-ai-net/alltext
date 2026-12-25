/* ==========================================================================
   AllText — Accessible Interactive Behaviors (Zero Framework Dependencies)
   - Keyboard-accessible mobile navigation (aria-expanded, Escape to close)
   - Accessible contact form validation with honeypot spam protection
   ========================================================================== */

(function () {
  'use strict';

  // 1. Mobile Navigation Menu (Keyboard + Screen Reader Accessible)
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    const closeMenu = (returnFocus) => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('is-open');
      if (returnFocus) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu(false);
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileMenu.classList.add('is-open');
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });
  }

  // 2. Dynamic Copyright Year Guard
  const yearNodes = document.querySelectorAll('[data-current-year]');
  const currentYear = new Date().getFullYear();
  yearNodes.forEach((node) => {
    if (Number(node.textContent) < currentYear) {
      node.textContent = String(currentYear);
    }
  });

  // 3. Accessibility Toolbar Widget (IS 5568 / WCAG 2.1 AA, Persistent via localStorage)
  const a11yWidget = document.querySelector('[data-a11y-widget]');
  if (a11yWidget) {
    const STORAGE_KEY = 'alltext_a11y_v1';
    const FONT_STEPS = [100, 115, 130, 150];
    const FLAGS = [
      'contrast-dark',
      'contrast-light',
      'grayscale',
      'links',
      'readable-font',
      'headings',
      'stop-motion',
      'big-cursor'
    ];

    const toggleBtn = a11yWidget.querySelector('[data-a11y-toggle]');
    const panel = a11yWidget.querySelector('[data-a11y-panel]');
    const closeBtn = a11yWidget.querySelector('[data-a11y-close]');
    const resetBtn = a11yWidget.querySelector('[data-a11y-reset]');
    const indicator = a11yWidget.querySelector('[data-a11y-indicator]');
    const fontReadout = a11yWidget.querySelector('[data-a11y-font-readout]');
    const liveRegion = a11yWidget.querySelector('[data-a11y-live]');
    const optionButtons = a11yWidget.querySelectorAll('[data-a11y-option]');
    const fontButtons = a11yWidget.querySelectorAll('[data-a11y-font]');

    const defaultState = () => ({
      fontScale: 100,
      'contrast-dark': false,
      'contrast-light': false,
      grayscale: false,
      links: false,
      'readable-font': false,
      headings: false,
      'stop-motion': false,
      'big-cursor': false
    });

    const loadState = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        return Object.assign(defaultState(), JSON.parse(raw));
      } catch (e) {
        return defaultState();
      }
    };

    let state = loadState();

    const saveState = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
    };

    const applyState = (announceText) => {
      const root = document.documentElement;
      root.style.fontSize = state.fontScale === 100 ? '' : `${state.fontScale}%`;
      if (fontReadout) {
        fontReadout.textContent = `${state.fontScale}%`;
      }

      let anyActive = state.fontScale !== 100;
      FLAGS.forEach((flag) => {
        const active = Boolean(state[flag]);
        root.classList.toggle(`a11y-${flag}`, active);
        if (active) anyActive = true;
      });

      optionButtons.forEach((btn) => {
        const key = btn.getAttribute('data-a11y-option');
        btn.setAttribute('aria-pressed', state[key] ? 'true' : 'false');
      });

      if (indicator) {
        indicator.hidden = !anyActive;
      }

      if (announceText && liveRegion) {
        liveRegion.textContent = announceText;
      }
    };

    const openPanel = () => {
      panel.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      closeBtn.focus();
    };

    const closePanel = (returnFocus) => {
      panel.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      if (returnFocus) {
        toggleBtn.focus();
      }
    };

    toggleBtn.addEventListener('click', () => {
      if (panel.hidden) {
        openPanel();
      } else {
        closePanel(false);
      }
    });

    closeBtn.addEventListener('click', () => closePanel(true));

    // Keyboard shortcuts: Escape closes panel; Alt+A toggles panel
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden) {
        closePanel(true);
      } else if (event.altKey && (event.key === 'a' || event.key === 'A' || event.key === 'ש')) {
        event.preventDefault();
        if (panel.hidden) {
          openPanel();
        } else {
          closePanel(true);
        }
      }
    });

    // Close when clicking outside widget
    document.addEventListener('click', (event) => {
      if (!panel.hidden && !a11yWidget.contains(event.target)) {
        closePanel(false);
      }
    });

    fontButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = btn.getAttribute('data-a11y-font');
        const idx = FONT_STEPS.indexOf(state.fontScale);
        const curIdx = idx === -1 ? 0 : idx;
        const nextIdx =
          dir === 'increase'
            ? Math.min(FONT_STEPS.length - 1, curIdx + 1)
            : Math.max(0, curIdx - 1);
        state.fontScale = FONT_STEPS[nextIdx];
        saveState();
        applyState(`${state.fontScale}%`);
      });
    });

    optionButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-a11y-option');
        const nextVal = !state[key];
        state[key] = nextVal;

        // Contrast modes are mutually exclusive
        if (key === 'contrast-dark' && nextVal) {
          state['contrast-light'] = false;
        } else if (key === 'contrast-light' && nextVal) {
          state['contrast-dark'] = false;
        }

        saveState();
        applyState(btn.textContent.trim());
      });
    });

    resetBtn.addEventListener('click', () => {
      state = defaultState();
      saveState();
      applyState(resetBtn.getAttribute('data-reset-msg') || '');
    });

    applyState('');
  }

  // 5. 2027 Interactive Visual Choreography (Respects Reduced Motion & A11y Stop-Motion)
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('a11y-stop-motion');

  // 5a. Glowing Scroll Progress Beam (60fps rAF)
  const progressBar = document.querySelector('[data-scroll-progress]');
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateProgress);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  // 5b. Cursor-Following Spotlight on Interactive Surfaces
  const spotlightNodes = document.querySelectorAll(
    '.card, .service-block, .client-badge, .client-logo-card, .timeline__item, .dossier-box, .form-card'
  );
  if (window.matchMedia('(pointer: fine)').matches) {
    spotlightNodes.forEach((el) => {
      el.classList.add('spotlight-surface');
      el.addEventListener('pointermove', (e) => {
        if (prefersReducedMotion()) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${(e.clientX - rect.left).toFixed(1)}px`);
        el.style.setProperty('--spot-y', `${(e.clientY - rect.top).toFixed(1)}px`);
      });
    });

    // Subtle 3D Perspective Tilt on Homepage Hero Visual
    const heroVisual = document.querySelector('.hero__visual');
    if (heroVisual) {
      heroVisual.addEventListener('pointermove', (e) => {
        if (prefersReducedMotion()) return;
        const rect = heroVisual.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        heroVisual.style.setProperty('--tilt-x', `${(-ny * 7).toFixed(2)}deg`);
        heroVisual.style.setProperty('--tilt-y', `${(nx * 7).toFixed(2)}deg`);
      });
      heroVisual.addEventListener('pointerleave', () => {
        heroVisual.style.setProperty('--tilt-x', '0deg');
        heroVisual.style.setProperty('--tilt-y', '0deg');
      });
    }
  }

  // 5c. Scroll-Triggered Staggered Reveal & Live Stat Number Counters
  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    const revealTargets = document.querySelectorAll(
      '.section-header, .card, .service-block, .client-badge, .client-logo-card, .timeline__item, .faq-item, .dossier-box, .cta-banner, .contact-list__item, .form-card, .map-card'
    );

    revealTargets.forEach((el, index) => {
      el.setAttribute('data-reveal', '');
      // Stagger siblings cleanly within the same parent grid
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const siblingIdx = Math.max(0, siblings.indexOf(el));
      const delayMs = Math.min(siblingIdx * 70, 280);
      if (delayMs > 0 && index > 0) {
        el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      }
    });

    document.documentElement.classList.add('js-motion');

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    // Animated Ease-Out Stat Counters (e.g. "40+" -> counts 0..40+, "מ-2006" -> 1990..2006)
    const statValues = document.querySelectorAll('.stat-item__value');
    if (statValues.length > 0) {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const node = entry.target;
            obs.unobserve(node);
            if (prefersReducedMotion()) return;

            const original = node.textContent.trim();
            // Match single numeric value with optional prefix/suffix (skip fractions like 24/7)
            if (original.includes('/')) return;
            const match = original.match(/^([^\d]*)(\d+)([^\d]*)$/);
            if (!match) return;

            const prefix = match[1];
            const targetNum = parseInt(match[2], 10);
            const suffix = match[3];
            if (Number.isNaN(targetNum)) return;

            const startNum = targetNum > 1900 ? targetNum - 26 : 0;
            const duration = 1100;
            const startTime = performance.now();
            node.setAttribute('aria-label', original);

            const step = (now) => {
              if (prefersReducedMotion()) {
                node.textContent = original;
                return;
              }
              const elapsed = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - elapsed, 3); // cubic ease-out
              const current = Math.round(startNum + (targetNum - startNum) * eased);
              node.textContent = `${prefix}${current}${suffix}`;
              if (elapsed < 1) {
                window.requestAnimationFrame(step);
              } else {
                node.textContent = original;
              }
            };
            window.requestAnimationFrame(step);
          });
        },
        { threshold: 0.4 }
      );
      statValues.forEach((el) => counterObserver.observe(el));
    }
  }
})();
