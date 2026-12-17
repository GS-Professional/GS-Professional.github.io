'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Smooth the real document scroll (no transformed virtual wrapper).
 * Framer Motion's existing useScroll and sticky canvas therefore keep reading
 * the same native scroll position. Touch, keyboard and scrollbar stay native.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    let pendingFocus: HTMLElement | null = null;

    const configure = () => {
      lenis?.destroy();
      lenis = null;
      pendingFocus = null;
      // If the user prefers reduced motion, do not intercept scroll at all.
      if (preference.matches) return;
      lenis = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        lerp: 0.085,
        syncTouch: false,
        autoResize: true,
        allowNestedScroll: true,
        respectReducedMotion: true,
      });
    };

    const onNavigate = (event: MouseEvent) => {
      if (!lenis || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') ||
          (link.target && link.target !== '_self')) return;
      const url = new URL(link.href, window.location.href);
      const current = new URL(window.location.href);
      if (url.origin !== current.origin || url.pathname !== current.pathname ||
          url.search !== current.search || !url.hash) return;

      let id: string;
      try {
        id = decodeURIComponent(url.hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      if (!target) return;

      // Keep the URL fragment, history and keyboard focus while avoiding
      // simultaneous CSS/native anchor animation and Lenis interpolation.
      event.preventDefault();
      if (window.location.hash !== url.hash) {
        history.pushState(history.state, '', url.hash);
      }
      pendingFocus = target;
      lenis.scrollTo(target, {
        duration: 0.85,
        easing: t => 1 - Math.pow(1 - t, 3),
        onComplete: () => {
          if (pendingFocus !== target || window.location.hash !== url.hash) return;
          pendingFocus = null;
          // Section targets can receive focus without introducing tab stops.
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        },
      });
    };

    configure();
    preference.addEventListener('change', configure);
    // Window bubbling allows the responsive menu's React handler to run first.
    window.addEventListener('click', onNavigate);
    return () => {
      pendingFocus = null;
      window.removeEventListener('click', onNavigate);
      preference.removeEventListener('change', configure);
      lenis?.destroy();
    };
  }, []);
  return null;
}
