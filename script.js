// JN PlastFix – interakce: smooth scroll, reveal on scroll, 3D tilt, logo shine, mapa modal (guard), hamburger, aktuální rok
/* JN PlastFix – UI */
(() => {
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Smooth scroll
  if (!prefersReduced) {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href').slice(1);
        const el = document.getElementById(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // Reveal on scroll (s fallbackem)
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('in'));
    }
  }

  // 3D tilt (jen když není reduced motion)
  if (!prefersReduced) {
    document.querySelectorAll('.tilt').forEach((card) => {
      let rAF = 0;
      const rotate = (x, y, rect) => {
        const rx = ((y - rect.top) / rect.height - 0.5) * -8;
        const ry = ((x - rect.left) / rect.width - 0.5) * 8;
        card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      };
      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const { clientX: x, clientY: y } = e;
        if (!rAF)
          rAF = requestAnimationFrame(() => {
            rotate(x, y, rect);
            rAF = 0;
          });
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Rok ve footeru
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Logo shine
  const logo = document.getElementById('logo-text');
  if (logo) {
    const triggerShine = () => {
      logo.classList.remove('shine');
      void logo.offsetWidth;
      logo.classList.add('shine');
    };
    logo.addEventListener('mouseenter', triggerShine);
    if (!prefersReduced) setInterval(triggerShine, 10000);
  }

  // Mapa – modal (guard)
  (function () {
    const openLink = document.getElementById('open-map');
    const modal = document.getElementById('map-modal');
    if (!openLink || !modal) return;

    const close = () => {
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
    };
    const open = (e) => {
      if (
        e &&
        (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button === 1)
      )
        return;
      e && e.preventDefault();
      modal.classList.add('show');
      modal.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      modal.querySelector('.map-close')?.focus({ preventScroll: true });
    };

    openLink.addEventListener('click', open);
    modal
      .querySelectorAll('[data-close-map]')
      .forEach((el) => el.addEventListener('click', close));
    document.addEventListener('keydown', (e) => {
      if (modal.classList.contains('show') && e.key === 'Escape') close();
    });
    modal.addEventListener('click', (e) => {
      const dialog = modal.querySelector('.map-modal__dialog');
      if (!dialog || !dialog.contains(e.target)) close();
    });
  })();

  // Hamburger menu (mobil)
  (function () {
    const header = document.querySelector('.site-header');
    const btn = document.getElementById('nav-toggle');
    const nav = document.getElementById('primary-nav');
    if (!header || !btn || !nav) return;

    const setOpen = (open) => {
      nav.setAttribute('data-open', open ? 'true' : 'false');
      header.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    const toggle = (e) => {
      e?.stopPropagation();
      setOpen(nav.getAttribute('data-open') !== 'true');
    };

    btn.addEventListener('click', toggle);
    // ovládání i klávesou (Enter/mezerník)
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });

    // zavřít po kliknutí na libovolný odkaz v menu
    nav
      .querySelectorAll('a')
      .forEach((a) => a.addEventListener('click', () => setOpen(false)));

    // klik mimo header zavře
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target)) setOpen(false);
    });
    // Escape zavře
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
  })();
})();
