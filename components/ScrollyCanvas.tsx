'use client';
import { useEffect, useRef, useState } from 'react';
import { useScroll, useMotionValueEvent, useReducedMotion, type MotionValue } from 'framer-motion';
import { KEYFRAMES, FRAME_COUNT, clamp, smooth, cover, frameForProgress } from '@/lib/frames';
import Overlay from './Overlay';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to load ' + url));
    image.src = url;
  });
}

function Canvas({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const context = el.getContext('2d', { alpha: false });
    if (!context) return;
    let disposed = false, raf = 0, lastFrame = -1;
    let width = 0, height = 0, images: HTMLImageElement[] = [];
    const draw = () => {
      raf = 0;
      if (disposed || !images.length || !width || !height) return;
      const frame = reduced ? 0 : frameForProgress(progress.get());
      if (frame === lastFrame) return;
      lastFrame = frame;
      const p = frame / (FRAME_COUNT - 1);
      const t = smooth((p - .18) / .65);
      const mobile = width / height < .85;
      const zoom = 1 + .07 * Math.sin(p * Math.PI) + .06 * p;
      const paint = (img: HTMLImageElement, alpha: number, shift: number) => {
        const r = cover(img.naturalWidth, img.naturalHeight, width, height, zoom, mobile ? .71 : .51, mobile ? .30 : .34);
        context.globalAlpha = alpha;
        context.drawImage(img, r.x + shift, r.y, r.width, r.height);
      };
      context.fillStyle = '#090b13'; context.globalAlpha = 1; context.fillRect(0, 0, width, height);
      // Darken around the cut to avoid a double-exposed silhouette. Both endpoints are preloaded.
      if (images.length === 1) paint(images[0], 1, 0);
      else if (images.length === 2) {
        paint(t < .5 ? images[0] : images[1], 1, 0);
        const eclipse = Math.pow(1 - Math.abs(t * 2 - 1), 3);
        if (eclipse > 0) {
          context.globalAlpha = eclipse * .95; context.fillStyle = '#090e22'; context.fillRect(0, 0, width, height);
        }
      } else {
        const source = p * (images.length - 1), index = Math.floor(source), blend = source - index;
        paint(images[index], 1, 0);
        if (index < images.length - 1) paint(images[index + 1], blend, 0);
      }
      context.globalAlpha = 1;
      el.dataset.frame = String(frame);
    };
    const schedule = () => { if (!raf && !disposed) raf = requestAnimationFrame(draw); };
    const resize = () => {
      const bounds = el.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2, 2300 / Math.max(bounds.width, bounds.height));
      width = Math.max(1, Math.round(bounds.width * ratio)); height = Math.max(1, Math.round(bounds.height * ratio));
      el.width = width; el.height = height; lastFrame = -1; schedule();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    const unsubscribe = progress.on('change', schedule);
    // The CSS poster remains visible until the keyframes are decoded.
    Promise.all(KEYFRAMES.map(loadImage)).then(loaded => {
      if (disposed) return;
      images = loaded; resize(); draw(); setReady(true);
    }).catch(() => { /* static poster stays in place */ });
    return () => { disposed = true; observer.disconnect(); unsubscribe(); cancelAnimationFrame(raf); };
  }, [progress, reduced]);
  return <canvas ref={canvas} className={'hero-canvas' + (ready ? ' is-ready' : '')} aria-hidden="true" />;
}

export default function ScrollyCanvas() {
  const region = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: region, offset: ['start start', 'end end'] });
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', p => {
    const next = p < .23 ? 0 : p < .62 ? 1 : 2;
    setChapter(current => current === next ? current : next);
  });
  return <section id="home" ref={region} className="scroll-film" aria-label="Introduction">
    <div className="film-sticky">
      <div className="hero-poster" aria-hidden="true" />
      <Canvas progress={scrollYProgress} reduced={reduced}/>
      <div className="film-shade" aria-hidden="true"/>
      <div className="film-vignette" aria-hidden="true"/>
      <Overlay progress={scrollYProgress} reduced={reduced} chapter={chapter}/>
      <div className="film-bottom wrap">
        <a className="scroll-prompt" href="#work"><span className="scroll-mouse"><i/></span><span>Scroll to explore</span></a>
        <div className="chapter-track" aria-hidden="true">{['INTRO', 'BUILD', 'FOCUS'].map((label, i) => <span key={label} className={chapter === i ? 'active' : ''}><i/>{label}</span>)}</div>
        <a className="skip-film" href="#work">Skip to work <span className="arrow-ne arrow-se" aria-hidden="true"/></a>
      </div>
    </div>
  </section>;
}
