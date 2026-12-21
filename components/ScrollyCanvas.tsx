'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, useScroll, useMotionValueEvent, useReducedMotion, type MotionValue } from 'framer-motion';
import { AVATAR_ASSETS, avatarRect, frameForProgress, sceneMix, turnPose, waveSway } from '@/lib/frames';
import { drawWave, drawCampus, drawTurn } from '@/lib/avatar-motion';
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
      if(stage>0){
        drawCampus(context,images[1],images[2],width,height,base.compact,p);
        // Feather only the edges of the campus plate into the coast backdrop.
        context.save();
        context.globalCompositeOperation='destination-in';
        const edge=context.createLinearGradient(0,0,0,height);
        edge.addColorStop(0,'transparent');
        edge.addColorStop(base.compact?.16:.12,'black');
        edge.addColorStop(base.compact?.51:.88,'black');
        edge.addColorStop(base.compact?.64:1,'transparent');
        context.fillStyle=edge;context.fillRect(0,0,width,height);
        const side=context.createLinearGradient(0,0,width,0);
        side.addColorStop(base.compact?0:.35,'transparent');
        if(!base.compact)side.addColorStop(.5,"rgba(0,0,0,.28)");
        side.addColorStop(base.compact?.10:.63,'black');
        side.addColorStop(.93,'black');side.addColorStop(1,'transparent');
        context.globalAlpha=stage;
        context.fillStyle=side;context.fillRect(0,0,width,height);
        context.restore();
      }
      const {reveal,pullback}=turnPose(p);
      if(p<.38){
        // Pull the crop down to reveal the legs as the camera retreats.
        const crop=(base.y+base.height)/height;
        const edge=crop+(1.24-crop)*pullback**(base.compact?2:1);
        const mask='linear-gradient(black '+(edge-.18*base.height/height)*100+'%,transparent '+edge*100+'%)';
        if(el.dataset.mask!==mask){el.style.maskImage=mask;el.dataset.mask=mask;}
        if(reveal<1){
          context.save();
          const zoom=1-.86*pullback;
          const bob=reduced?0:Math.sin(time*1.7)*base.height*.0045;
          drawWave(context,images[0],{...base,x:base.x+base.width*.435*(1-zoom),
            y:base.y+bob+pullback*height*.46,width:base.width*zoom,height:base.height*zoom},time);
          context.restore();
        }
        if(reveal>0) drawTurn(context,images[3],images[4],images[0],images[5],base,width,height,p);
      }else if(el.dataset.mask!=='campus'){
        el.style.maskImage='none';el.dataset.mask='campus';
      }
      el.dataset.frame=String(frame);
      el.dataset.scene=String(stage>=.5 ? 1 : 0);
      el.dataset.transition=stage>0 && stage<1?'0-1':'none';
      el.dataset.wave=String(Math.round(waveSway(time)*100));
      if(!didPaint){didPaint=true;setReady(true);}
      if(!reduced && reveal<1) schedule();
    };
    function schedule(){ if(!raf && !disposed && visible && !document.hidden) raf=requestAnimationFrame(draw); }
    const resize=()=>{
      const bounds=el.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      // Use device pixels up to an 8K edge or 16 MP surface, keeping layout in CSS pixels.
      const ratio=Math.min(window.devicePixelRatio||1,8192/Math.max(bounds.width,bounds.height),
        Math.sqrt(16777216/(bounds.width*bounds.height)));
      width=bounds.width;height=bounds.height;
      el.width=Math.round(width*ratio); el.height=Math.round(height*ratio);el.dataset.mask='';
      context.setTransform(el.width/width,0,0,el.height/height,0,0);
      context.imageSmoothingQuality='high';
      lastFrame=-1;schedule();
    };
    window.addEventListener('resize',resize);
    const observer=new ResizeObserver(resize);observer.observe(el);
    const visibility=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){lastFrame=-1;schedule();}else if(raf){cancelAnimationFrame(raf);raf=0;}
    });visibility.observe(el);
    const onVisibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else{lastFrame=-1;schedule();}};
    document.addEventListener('visibilitychange',onVisibility);
    const unsubscribe=progress.on('change',schedule);
    Promise.all((reduced?AVATAR_ASSETS.slice(0,1):AVATAR_ASSETS).map(loadImage)).then(loaded=>{
      if(disposed)return;
      images=loaded;start=performance.now();resize();
    }).catch(()=>{/* CSS avatar poster remains available if loading fails. */});
    return ()=>{disposed=true;window.removeEventListener('resize',resize);observer.disconnect();visibility.disconnect();document.removeEventListener('visibilitychange',onVisibility);unsubscribe();cancelAnimationFrame(raf);};
  },[progress,reduced]);
  return <canvas ref={canvas} className={'hero-canvas'+(ready?' is-ready':'')} aria-hidden="true"/>;
}

export default function ScrollyCanvas() {
  const region = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: region, offset: ['start start', 'end end'] });
  const drift=useTransform(scrollYProgress,[0,.4,1],[1,1.06,1.1]);
  const backdrop=useTransform(scrollYProgress,[0,.16,.4,1],[1,1,0,0]);
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', p => {
    const next = p < .27 ? 0 : 1;
    setChapter(current => current === next ? current : next);
  });
  return <section id="home" ref={region} className="scroll-film" aria-label="Introduction">
    <div className="film-sticky">
      <motion.div aria-hidden="true" className="coast" style={{scale:reduced?1:drift,opacity:reduced?1:backdrop}}/>
      <div className="hero-poster" role="img" aria-label={chapter===0?'Sanjay waving hello':'Sanjay walking towards the entrance of NITK Surathkal at dusk'} />
      <Canvas progress={scrollYProgress} reduced={reduced}/>
      <div className="film-shade" aria-hidden="true"/>
      <div className="film-vignette" aria-hidden="true"/>
      <Overlay progress={scrollYProgress} reduced={reduced} chapter={chapter}/>
    </div>
  </section>;
}
