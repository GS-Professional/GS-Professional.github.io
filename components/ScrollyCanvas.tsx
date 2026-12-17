'use client';
import { useEffect, useRef, useState } from 'react';
import { useScroll, useMotionValueEvent, useReducedMotion, type MotionValue } from 'framer-motion';
import { PORTRAIT, FRAME_COUNT, smooth, portraitRect, frameForProgress } from '@/lib/frames';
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
    let width = 0, height = 0, portrait: HTMLImageElement | null = null;
    const draw = () => {
      raf = 0;
      if (disposed || !portrait || !width || !height) return;
      const frame = reduced ? 0 : frameForProgress(progress.get());
      if (frame === lastFrame) return;
      lastFrame = frame;
      const p = frame / (FRAME_COUNT - 1);
      const t = smooth(p);
      const r = portraitRect(portrait.naturalWidth, portrait.naturalHeight, width, height, p);
      const cx = r.x + r.width * .5;
      context.globalAlpha = 1;
      // The portrait stays unretouched; studio lighting is painted behind it.
      context.fillStyle = '#080a13';
      context.fillRect(0, 0, width, height);
      const glow = (x: number, y: number, radius: number, stops: [number, string][]) => {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        stops.forEach(([at, color]) => gradient.addColorStop(at, color));
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);
      };
      glow(cx - r.width * .2, height * (.32 + .05 * t), Math.max(width * .48, height * .53), [
        [0, '#203e84'], [.45, '#12254e'], [1, '#080a1300'],
      ]);
      glow(cx + r.width * .36, height * (.55 - .12 * t), Math.max(width * .37, height * .5), [
        [0, '#bd603a'], [.33, '#66301d'], [.68, '#291a1b88'], [1, '#080a1300'],
      ]);
      glow(cx, height * .31, r.width * .52, [[0, '#c5cce31c'], [1, '#080a1300']]);
      // Draw the clean cutout with a soft rim shadow, never facial warping.
      context.save();
      context.shadowColor = '#20357288';
      context.shadowBlur = Math.max(7, width * .012);
      context.drawImage(portrait, r.x, r.y, r.width, r.height);
      context.restore();
      // Blend the portrait's lower edge into the hero rather than cutting it off.
      const floor = context.createLinearGradient(0, r.y + r.height * .70, 0, r.y + r.height);
      floor.addColorStop(0, '#080a1000');
      floor.addColorStop(.62, '#080a10ab');
      floor.addColorStop(1, '#080a10');
      context.fillStyle = floor;
      context.fillRect(0, r.y + r.height * .7, width, Math.max(height, r.height));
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
    // The CSS poster remains visible until the portrait is decoded.
    loadImage(PORTRAIT).then(loaded => {
      if (disposed) return;
      portrait = loaded; resize(); draw(); setReady(true);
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
      <div className="hero-poster" role="img" aria-label="Professional portrait of Goru Sanjay" />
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
