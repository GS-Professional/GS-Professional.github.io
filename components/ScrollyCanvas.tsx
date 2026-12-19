'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, useScroll, useMotionValueEvent, useReducedMotion, type MotionValue } from 'framer-motion';
import { AVATAR_ASSETS, smooth, avatarRect, frameForProgress, sceneMix, waveSway, type Scene } from '@/lib/frames';
import { renderAvatar } from '@/lib/avatar-motion';
import Overlay from './Overlay';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => image.decode().then(()=>resolve(image),()=>resolve(image));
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
    const context = el.getContext('2d');
    if (!context) return;
    let disposed = false, visible = true, raf = 0, lastFrame = -1, lastProgress = -1, lastPaint = -Infinity;
    let width = 0, height = 0, images: HTMLImageElement[] = [];
    let didPaint=false;
    let start = performance.now();
    const draw = (now: number) => {
      raf = 0;
      if (disposed || !images.length || !width || !height || !visible || document.hidden) return;
      const p = reduced ? 0 : Math.max(0, Math.min(1, progress.get()));
      const frame = frameForProgress(p);
      if (reduced && frame === lastFrame) return;
      // While scrolling, paint every refresh using continuous progress.
      if (!reduced && p === lastProgress && now-lastPaint < 30) { schedule(); return; }
      lastProgress=p; lastFrame=frame; lastPaint=now;
      const time = reduced ? 0 : Math.max(0,(now-start)/1000);
      const stage = sceneMix(p);
      const base = avatarRect(images[0].naturalWidth, images[0].naturalHeight, width, height, p);
      context.clearRect(0,0,width,height);
      const drawScene=(scene:Scene,alpha:number)=>{
        if(alpha<=0)return;
        const bob=reduced?0:Math.sin(time*1.7+scene*.6)*base.height*.0045;
        context.save();
        context.globalAlpha=alpha;
        renderAvatar(context,images[scene],{...base,y:base.y+bob},scene,time);
        context.restore();
      };
      // Stagger the portrait after the heading. Never superimpose two faces.
      const incoming=stage.mix>=.5;
      const opacity=smooth(Math.abs(stage.mix-.5)*2);
      context.save();
      context.translate(0,(incoming?1:-1)*(1-opacity)*base.height*.035);
      drawScene(incoming?stage.to:stage.from,opacity);
      context.restore();
      el.dataset.frame=String(frame);
      el.dataset.scene=String(stage.mix>=.5 ? stage.to : stage.from);
      el.dataset.transition=stage.from===stage.to?'none':stage.from+'-'+stage.to;
      el.dataset.wave=String(Math.round(waveSway(time)*100));
      if(!didPaint){didPaint=true;setReady(true);}
      if(!reduced) schedule();
    };
    function schedule(){ if(!raf && !disposed && visible && !document.hidden) raf=requestAnimationFrame(draw); }
    const resize=()=>{
      const bounds=el.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      const ratio=Math.min(window.devicePixelRatio||1,1.5,1600/Math.max(bounds.width,bounds.height));
      width=Math.max(1,Math.round(bounds.width*ratio));height=Math.max(1,Math.round(bounds.height*ratio));
      el.width=width; el.height=height;
      const rect=avatarRect(960,960,width,height,0);
      const fade=(rect.y+rect.height*.83)*100/height;
      const end=(rect.y+rect.height)*100/height;
      el.style.maskImage='linear-gradient(black '+fade+'%, transparent '+end+'%)';
      lastFrame=-1;schedule();
    };
    const observer=new ResizeObserver(resize);observer.observe(el);
    const visibility=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){lastFrame=-1;schedule();}else if(raf){cancelAnimationFrame(raf);raf=0;}
    });visibility.observe(el);
    const onVisibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else{lastFrame=-1;schedule();}};
    document.addEventListener('visibilitychange',onVisibility);
    const unsubscribe=progress.on('change',schedule);
    Promise.all(AVATAR_ASSETS.map(loadImage)).then(loaded=>{
      if(disposed)return;
      images=loaded;start=performance.now();resize();
    }).catch(()=>{/* CSS avatar poster remains available if loading fails. */});
    return ()=>{disposed=true;observer.disconnect();visibility.disconnect();document.removeEventListener('visibilitychange',onVisibility);unsubscribe();cancelAnimationFrame(raf);};
  },[progress,reduced]);
  return <canvas ref={canvas} className={'hero-canvas'+(ready?' is-ready':'')} aria-hidden="true"/>;
}

export default function ScrollyCanvas() {
  const region = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: region, offset: ['start start', 'end end'] });
  // The rings expand as a pose clears and contract around the next one.
  const rotation = useTransform(scrollYProgress, [0,1], [-24,126]);
  const stops = [0,.16,.25,.34,.53,.64,.75,1];
  const orbitScale = useTransform(scrollYProgress, stops, [1,1.02,1.25,1,.98,1.25,1,1.08]);
  const orbitOpacity = useTransform(scrollYProgress, stops, [.55,.55,1,.5,.5,1,.6,.65]);
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', p => {
    const next = p < .20 ? 0 : p < .57 ? 1 : 2;
    setChapter(current => current === next ? current : next);
  });
  return <section id="home" ref={region} className="scroll-film" aria-label="Introduction">
    <div className="film-sticky">
      <div className="hero-poster" role="img" aria-label="Stylized 3D avatar of Goru Sanjay greeting the viewer" />
      {!reduced && <motion.div aria-hidden="true" className="studio-orbits"
        style={{rotate:rotation, scale:orbitScale, opacity:orbitOpacity}}>
        <i/><i/><i/>
      </motion.div>}
      <Canvas progress={scrollYProgress} reduced={reduced}/>
      <div className="film-shade" aria-hidden="true"/>
      <div className="film-vignette" aria-hidden="true"/>
      <Overlay progress={scrollYProgress} reduced={reduced} chapter={chapter}/>
    </div>
  </section>;
}
