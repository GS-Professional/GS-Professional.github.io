/**
 * Personal Portfolio — Interactions & Animations
 * Handles: header scroll, mobile nav, scroll reveal, counters,
 * active nav link, scroll progress, hero load-in.
 */
(() => {
  'use strict';

  const doc = document.documentElement;
  const body = document.body;
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  const progressBar = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------
   * 1. HEADER SCROLL STATE
   * ------------------------------------------ */
  const onScrollHeader = () => {
    if (!header) return;
    const scrolled = window.scrollY > 10;
    header.classList.toggle('scrolled', scrolled);
  };

  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ------------------------------------------
   * 2. SCROLL PROGRESS BAR
   * ------------------------------------------ */
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = doc.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* ------------------------------------------
   * 3. MOBILE NAV
   * ------------------------------------------ */
  const openNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    body.classList.add('nav-open');
  };

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    body.classList.remove('nav-open');
  };

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('open');
      if (isOpen) closeNav();
      else openNav();
    });
  }

  // Close nav when a nav link is clicked
  if (nav) {
    nav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeNav();
      });
    });
  }

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) {
      closeNav();
      navToggle.focus();
    }
  });

  // Close when clicking outside the header
  document.addEventListener('click', (e) => {
    if (!nav || !navToggle) return;
    const isOpen = nav.classList.contains('open');
    if (!isOpen) return;
    const withinHeader = header && header.contains(e.target);
    if (!withinHeader) closeNav();
  });

  // Reset nav state when resizing to desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 860) {
        closeNav();
      }
    }, 100);
  });

  /* ------------------------------------------
   * 4. HERO LOAD-IN ANIMATION
   * ------------------------------------------ */
  const heroReveals = Array.from(document.querySelectorAll('.hero .reveal'));

  const revealHero = () => {
    if (reduceMotion) {
      heroReveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    heroReveals.forEach((el, i) => {
      // Stagger the hero elements for a polished entrance
      const delay = 120 + i * 120;
      el.style.transitionDelay = delay + 'ms';

      const cleanup = () => {
        el.style.transitionDelay = '';
        el.removeEventListener('transitionend', cleanup);
      };
      el.addEventListener('transitionend', cleanup);

      // Use rAF to ensure the initial hidden state is painted first
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.classList.add('is-visible');
        });
      });
    });
  };

  // Trigger hero animation as soon as the DOM is ready.
  // The script is at the end of the body, so this runs after parsing.
  // Use a small rAF to let the browser paint the initial hidden state.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', revealHero, { once: true });
  } else {
    // DOM already parsed
    revealHero();
  }

  /* ------------------------------------------
   * 5. SCROLL REVEAL (IntersectionObserver)
   * ------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal')).filter(
    (el) => !el.closest('.hero')
  );

  // Assign stagger delays for sibling reveal elements in grids/groups
  const staggerContainers = [
    '.about-stats',
    '.skills-grid',
    '.projects-grid',
    '.approach-strip',
    '.contact-links'
  ];

  staggerContainers.forEach((selector) => {
    const container = document.querySelector(selector);
    if (!container) return;
    const children = Array.from(container.querySelectorAll(':scope > .reveal, :scope > li'));
    children.forEach((child, index) => {
      // Only set if not already set and if it's a reveal
      if (child.classList.contains('reveal')) {
        child.dataset.revealDelay = String(index * 100);
      }
    });
  });

  // Also stagger exp items a touch
  document.querySelectorAll('.exp-item.reveal').forEach((el, i) => {
    el.dataset.revealDelay = String(Math.min(i * 80, 240));
  });

  // Also stagger edu/cert side blocks
  document.querySelectorAll('.edu-side-block.reveal').forEach((el, i) => {
    el.dataset.revealDelay = String(i * 100);
  });

  const showReveal = (el) => {
    const delay = parseInt(el.dataset.revealDelay || '0', 10);
    if (delay > 0 && !reduceMotion) {
      el.style.transitionDelay = delay + 'ms';
    }
    el.classList.add('is-visible');

    // Clean up inline delay after transition so hover transitions aren't affected
    const cleanup = () => {
      el.style.transitionDelay = '';
      el.removeEventListener('transitionend', cleanup);
    };
    el.addEventListener('transitionend', cleanup);
  };

  if (reduceMotion) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showReveal(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback: show everything
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------
   * 6. NUMBER COUNTERS
   * ------------------------------------------ */
  const counters = Array.from(document.querySelectorAll('.stat-number[data-count]'));
  const animatedCounters = new WeakSet();

  const animateCounter = (el) => {
    if (animatedCounters.has(el)) return;
    animatedCounters.add(el);

    const target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;

    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = String(value);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = String(target);
      }
    };

    requestAnimationFrame(tick);
  };

  if (counters.length > 0) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((c) => counterObserver.observe(c));
    } else {
      counters.forEach((c) => animateCounter(c));
    }
  }

  /* ------------------------------------------
   * 7. ACTIVE NAV LINK ON SCROLL
   * ------------------------------------------ */
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));

  const setActiveLink = () => {
    if (sections.length === 0 || navLinks.length === 0) return;

    const offset = window.innerHeight * 0.25;
    let currentId = '';

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      const top = rect.top;
      const bottom = rect.bottom;
      if (top <= offset && bottom > offset) {
        currentId = section.id;
      }
    });

    // If near bottom of page, highlight contact
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 80) {
      currentId = 'contact';
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const matches = href === '#' + currentId;
      link.classList.toggle('active', matches);
    });
  };

  window.addEventListener('scroll', setActiveLink, { passive: true });
  window.addEventListener('resize', setActiveLink);
  setActiveLink();

  /* ------------------------------------------
   * 8. BACK TO TOP (smooth fallback)
   * ------------------------------------------ */
  if (backToTop) {
    backToTop.addEventListener('click', (e) => {
      // Let the native anchor work, but enhance with smooth scroll for consistency
      // (CSS scroll-behavior handles it; this is just a safe fallback)
      const href = backToTop.getAttribute('href');
      if (href === '#home') {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? 'auto' : 'smooth'
        });
        // move focus to top for accessibility
        const home = document.getElementById('home');
        if (home) {
          home.setAttribute('tabindex', '-1');
          home.focus({ preventScroll: true });
        }
      }
    });
  }

  /* ------------------------------------------
   * 9. SUBTLE PORTRAIT PARALLAX (desktop only)
   * ------------------------------------------ */
  const portraitFrame = document.querySelector('.portrait-frame');
  const heroVisual = document.querySelector('.hero-visual');

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (portraitFrame && heroVisual && canHover && !reduceMotion) {
    let rafId = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const lerp = (a, b, t) => a + (b - a) * t;

    const renderParallax = () => {
      currentX = lerp(currentX, targetX, 0.08);
      currentY = lerp(currentY, targetY, 0.08);

      const rotateY = currentX * 4; // degrees
      const rotateX = -currentY * 4;
      const translateX = currentX * 6;
      const translateY = currentY * 6;

      portraitFrame.style.transform =
        `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`;

      // Also nudge the floating tags slightly for depth
      const topTag = portraitFrame.querySelector('.portrait-tag--top');
      const bottomTag = portraitFrame.querySelector('.portrait-tag--bottom');
      if (topTag) {
        topTag.style.transform = `translate3d(${(-currentX * 10).toFixed(2)}px, ${(-currentY * 10).toFixed(2)}px, 0)`;
      }
      if (bottomTag) {
        bottomTag.style.transform = `translate3d(${(currentX * 8).toFixed(2)}px, ${(currentY * 8).toFixed(2)}px, 0)`;
      }

      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      if (dx > 0.001 || dy > 0.001) {
        rafId = requestAnimationFrame(renderParallax);
      } else {
        rafId = null;
      }
    };

    const onMove = (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      targetX = (x - 0.5) * 2;
      targetY = (y - 0.5) * 2;
      if (!rafId) rafId = requestAnimationFrame(renderParallax);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(renderParallax);
    };

    heroVisual.addEventListener('mousemove', onMove);
    heroVisual.addEventListener('mouseleave', onLeave);
  }

  /* ------------------------------------------
   * 10. DEMO PLACEHOLDER LINKS
   * ------------------------------------------ */
  // Prevent bare "#" demo links from jumping to top.
  document.querySelectorAll('a[href="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
    });
  });

  /* ------------------------------------------
   * 11. CONSOLE SIGNATURE (small easter egg)
   * ------------------------------------------ */
  // A friendly note for anyone poking around.
  // eslint-disable-next-line no-console
  console.log(
    '%cAlex Morgan %c— Portfolio',
    'font-family: Georgia, serif; font-size: 20px; font-style: italic; color: #2D5A3F;',
    'font-family: sans-serif; font-size: 12px; color: #5F5E59;'
  );

})();
