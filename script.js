/* =========================================================
   AURELIUS — Merged Premium JavaScript (v2.0)
   Performance optimized + Micro-interactions
   ========================================================= */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- 1. PRELOADER (fast: 350ms max) ---------- */
  const preloader = $('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => preloader.classList.add('loaded'), 350);
    });
    // Fallback: force hide after 2s even if load never fires
    setTimeout(() => preloader.classList.add('loaded'), 2000);
  }

  /* ---------- 2. HEADER SCROLL STATE ---------- */
  const header = $('#siteHeader');
  const onScrollHeader = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- 3. SCROLL PROGRESS ---------- */
  const progress = $('#scrollProgress');
  if (progress) {
    const updateProgress = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      progress.style.width = max > 0 ? (h.scrollTop / max) * 100 + '%' : '0%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- 4. MOBILE DRAWER ---------- */
  const toggle = $('#mobileNavToggle');
  const drawer = $('#mobileDrawer');
  const backdrop = $('#drawerBackdrop');
  const closeBtn = $('#drawerCloseBtn');

  const openDrawer = () => {
    drawer?.classList.add('open');
    backdrop?.classList.add('open');
    toggle?.classList.add('active');
    toggle?.setAttribute('aria-label', 'Close Menu');
    toggle?.setAttribute('aria-expanded', 'true');
    drawer?.setAttribute('aria-hidden', 'false');
    drawer?.toggleAttribute('inert', false);
    document.body.classList.add('no-scroll');
  };
  const closeDrawer = () => {
    drawer?.classList.remove('open');
    backdrop?.classList.remove('open');
    toggle?.classList.remove('active');
    toggle?.setAttribute('aria-label', 'Open Menu');
    toggle?.setAttribute('aria-expanded', 'false');
    drawer?.setAttribute('aria-hidden', 'true');
    drawer?.toggleAttribute('inert', true);
    document.body.classList.remove('no-scroll');
  };

  toggle?.addEventListener('click', () => {
    drawer?.classList.contains('open') ? closeDrawer() : openDrawer();
  });
  closeBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  $$('.drawer-link').forEach(link => link.addEventListener('click', closeDrawer));

  /* ---------- 5. SCROLL REVEAL (IntersectionObserver) ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal-up').forEach(el => io.observe(el));
  } else {
    $$('.reveal-up').forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- 6. ANIMATED COUNTERS ---------- */
  const counters = $$('[data-counter]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.counter, 10);
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const elapsed = now - start;
        const pct = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - pct, 3); // ease-out cubic
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (pct < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
      };
      requestAnimationFrame(step);
    };

    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  } else {
    counters.forEach(c => c.textContent = parseInt(c.dataset.counter, 10).toLocaleString());
  }

  /* ---------- 7. CUSTOM CURSOR (desktop only) ---------- */
  if (!reduceMotion && !isTouch) {
    const cursor = document.createElement('div');
    cursor.className = 'aurelius-cursor';
    document.body.appendChild(cursor);

    let tx = 0, ty = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });

    const render = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);

    const attachHover = (el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    };
    $$('a, button, .btn, .nav-link, .filter-btn, .facility-card, .membership-card, .trainer-card').forEach(attachHover);
  }

  /* ---------- 8. MAGNETIC GOLD GLOW on .btn-gold ---------- */
  $$('.btn-gold').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
      btn.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
    });
  });

  /* ---------- 9. 3D TILT on Cards (desktop only) ---------- */
  if (!reduceMotion && !isTouch) {
    $$('.facility-card, .membership-card, .trainer-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 10. IMAGE FADE-IN ---------- */
  $$('img').forEach(img => {
    if (img.complete) img.classList.add('loaded');
    else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
  });

  /* ---------- 11. SANCTUARY PILLS — City Switch ---------- */
  const cityData = {
    islamabad: {
      city: 'Islamabad — Margalla Enclave',
      address: 'Plot 14, Street 4, Sector F-6/3, Islamabad',
      phone: '+92 (51) 890-4400',
      email: 'concierge@aureliusclub.com',
      hours: 'Mon–Sun: 05:30 – 23:30'
    },
    london: {
      city: 'London — Mayfair',
      address: '28 Mount Street, Mayfair, London W1K 2RW',
      phone: '+44 20 7946 0912',
      email: 'mayfair@aureliusclub.com',
      hours: 'Mon–Sun: 05:00 – 23:00'
    },
    dubai: {
      city: 'Dubai — DIFC Gate Village',
      address: 'Gate Village 08, DIFC, Dubai',
      phone: '+971 4 378 4400',
      email: 'difc@aureliusclub.com',
      hours: 'Mon–Sun: 05:00 – 24:00'
    },
    geneva: {
      city: 'Geneva — Rue du Rhône',
      address: 'Rue du Rhône 42, 1204 Genève',
      phone: '+41 22 318 4400',
      email: 'geneva@aureliusclub.com',
      hours: 'Mon–Sun: 06:00 – 22:00'
    }
  };

  const setCity = (key) => {
    const data = cityData[key];
    if (!data) return;
    const map = {
      liveCity: data.city,
      contactCity: data.city,
      contactAddress: data.address,
      contactPhone: data.phone,
      contactEmail: data.email,
      contactHours: data.hours
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });
    const sanctuarySelect = $('#cSanctuary');
    if (sanctuarySelect) sanctuarySelect.value = key;
  };

  $$('.sanctuary-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      $$('.sanctuary-pill').forEach(p => {
        p.classList.remove('active');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-pressed', 'true');
      setCity(pill.dataset.city);
    });
  });
  $('#cSanctuary')?.addEventListener('change', (event) => {
    const key = event.currentTarget.value;
    $$('.sanctuary-pill').forEach(pill => {
      const active = pill.dataset.city === key;
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-pressed', String(active));
    });
    setCity(key);
  });

  /* ---------- 12. SMOOTH SCROLL for nav links ---------- */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const headerOffset = header?.getBoundingClientRect().height ?? 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- 13. ACTIVE NAV LINK on scroll ---------- */
  if ('IntersectionObserver' in window) {
    const sections = $$('section[id]');
    const navMap = {};
    $$('.nav-link').forEach(a => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) navMap[href.slice(1)] = a;
    });
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$('.nav-link').forEach(a => a.classList.remove('active'));
          navMap[entry.target.id]?.classList.add('active');
        }
      });
    }, { threshold: 0.4, rootMargin: '-82px 0px -40% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* ---------- 14. MODAL (Tour Booking) ---------- */
  const modal = $('#tourModal');
  const closeModalBtn = $('#closeModalBtn');
  let lastFocus = null;

  const openModal = () => {
    lastFocus = document.activeElement;
    modal?.classList.add('open');
    modal?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    setTimeout(() => {
      modal?.querySelector('input')?.focus();
    }, 100);
  };
  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  };

  $$('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', openModal);
  });
  closeModalBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal?.classList.contains('open')) closeModal();
      if (drawer?.classList.contains('open')) closeDrawer();
    }
  });

  /* ---------- 15. TOAST NOTIFICATIONS ---------- */
  const toast = $('#toast');
  const toastText = $('#toastText');
  let toastTimer;

  const showToast = (msg, duration = 3500) => {
    if (!toast || !toastText) return;
    toastText.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
  };

  /* ---------- 16. FORM SUBMISSIONS (with validation) ---------- */
  const validateForm = (form) => {
    const required = $$('[required]', form);
    for (const field of required) {
      const val = field.value.trim();
      if (!val) {
        field.focus();
        field.style.borderColor = 'var(--gold-primary)';
        showToast('Please complete all required fields.');
        setTimeout(() => field.style.borderColor = '', 2000);
        return false;
      }
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        field.focus();
        showToast('Please enter a valid email address.');
        return false;
      }
    }
    return true;
  };

  const inquiryForm = $('#inquiryForm');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(inquiryForm)) return;
      showToast('Your membership inquiry has been received. Our concierge will contact you within 24 hours.');
      inquiryForm.reset();
    });
  }

  const tourForm = $('#tourForm');
  if (tourForm) {
    tourForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(tourForm)) return;
      showToast('Your private tour has been confirmed. We will reach out shortly.');
      tourForm.reset();
      closeModal();
    });
  }

  /* ---------- 17. INIT LOG ---------- */
  console.log('%c AURELIUS ', 'background:#C8A96E;color:#080809;font-weight:bold;padding:4px 10px;', 'Premium site ready — v2.0');
})();