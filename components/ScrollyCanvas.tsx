'use client';
import { useEffect, useRef, useState } from 'react';
import { useScroll, useMotionValueEvent, useReducedMotion, type MotionValue } from 'framer-motion';
import { AVATAR_ASSETS, FRAME_COUNT, smooth, avatarRect, frameForProgress, sceneMix, waveSway, type Scene } from '@/lib/frames';
import { renderAvatar } from '@/lib/avatar-motion';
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
    // Offscreen transparent layers are used only during the two light-wipe transitions.
    const aLayer = document.createElement('canvas'), bLayer = document.createElement('canvas');
    const a = aLayer.getContext('2d'), b = bLayer.getContext('2d');
    if (!a || !b) return;
    let disposed = false, visible = true, raf = 0, lastFrame = -1, lastPaint = -Infinity;
    let width = 0, height = 0, images: HTMLImageElement[] = [];
    let didPaint=false;
    let start = performance.now();
    const glow = (x: number, y: number, radius: number, stops: [number, string][]) => {
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
      stops.forEach(([at, color]) => gradient.addColorStop(at, color));
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    };
    const draw = (now: number) => {
      raf = 0;
      if (disposed || !images.length || !width || !height || !visible || document.hidden) return;
      const frame = reduced ? 0 : frameForProgress(progress.get());
      if (reduced && frame === lastFrame) return;
      if (!reduced && frame === lastFrame && now-lastPaint < 31) { schedule(); return; }
      lastFrame = frame;lastPaint=now;
      const p = frame / (FRAME_COUNT - 1);
      const time = reduced ? 0 : Math.max(0,(now-start)/1000);
      const t = smooth(p);
      const stage = sceneMix(p);
      const base = avatarRect(images[0].naturalWidth, images[0].naturalHeight, width, height, p);
      const cx=base.x+base.width*.5;
      context.globalAlpha=1;context.globalCompositeOperation='source-over';
      context.fillStyle='#080a13';context.fillRect(0,0,width,height);
      glow(cx-base.width*.25, height*(.32+.06*t), Math.max(width*.48,height*.53), [[0,'#234585'],[.45,'#13264f'],[1,'#080a1300']]);
      glow(cx+base.width*.36, height*(.55-.14*t), Math.max(width*.37,height*.5), [[0,'#ad5433'],[.33,'#5b2d20'],[.68,'#291a1b88'],[1,'#080a1300']]);
      // Quiet, moving depth lights in the background, never over the face.
      if (!reduced) {
        context.fillStyle='#b3d4ff66';
        for(let i=0;i<12;i++){
          const xx=base.x+base.width*(.15+((i*61)%100)/130);
          const yy=height*(.08+((i*37)%83)/105)+Math.sin(time*.6+i)*height*.01;
          context.globalAlpha=.3+.25*Math.sin(time*.8+i);
          context.beginPath();context.arc(xx,yy,Math.max(.7,width*.00085),0,Math.PI*2);context.fill();
        }
        context.globalAlpha=1;
      }
      const drawScene=(ctx:CanvasRenderingContext2D,scene:Scene,shift=0)=>{
        // Natural idle movement, plus a small depth shift during a transition.
        const bob=reduced?0:Math.sin(time*1.7+scene*.6)*base.height*.0045;
        const r={...base,x:base.x+shift,y:base.y+bob};
        renderAvatar(ctx,images[scene],r,scene,time);
      };
      if(stage.from===stage.to){
        drawScene(context,stage.from);
      }else{
        const m=stage.mix,feather=base.width*.135;
        const split=base.x-feather+(base.width+2*feather)*m;
        a.clearRect(0,0,width,height);b.clearRect(0,0,width,height);
        drawScene(a,stage.from,-base.width*.025*m);
        drawScene(b,stage.to,base.width*.025*(1-m));
        // A complementary soft mask sweeps through the avatar as the pose changes.
        const mask=(ctx:CanvasRenderingContext2D,incoming:boolean)=>{
          ctx.save();ctx.globalCompositeOperation='destination-in';
          const g=ctx.createLinearGradient(split-feather*.5,0,split+feather*.5,0);
          g.addColorStop(0,incoming?'#ffffffff':'#ffffff00');
          g.addColorStop(1,incoming?'#ffffff00':'#ffffffff');
          ctx.fillStyle=g;ctx.fillRect(0,0,width,height);ctx.restore();
        };
        mask(a,false);mask(b,true);
        context.drawImage(aLayer,0,0);context.drawImage(bLayer,0,0);
        const pulse=Math.sin(Math.PI*m)*.18;
        if(pulse>.001) glow(split,base.y+base.height*.46,base.width*.27,[[0,`rgba(124,193,255,${pulse})`],[1,'#080a1300']]);
      }
      // Blend the waist into the lower hero while preserving the animated hands.
      const y0=base.y+base.height*.83,y1=base.y+base.height;
      const floor=context.createLinearGradient(0,y0,0,y1);
      floor.addColorStop(0,'#080a1000');floor.addColorStop(.65,'#080a10b5');floor.addColorStop(1,'#080a10');
      context.fillStyle=floor;context.fillRect(0,y0,width,Math.max(height,base.height));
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
      const ratio=Math.min(window.devicePixelRatio||1,1.75,2100/Math.max(bounds.width,bounds.height));
      width=Math.max(1,Math.round(bounds.width*ratio));height=Math.max(1,Math.round(bounds.height*ratio));
      el.width=aLayer.width=bLayer.width=width;el.height=aLayer.height=bLayer.height=height;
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
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', p => {
    const next = p < .23 ? 0 : p < .62 ? 1 : 2;
    setChapter(current => current === next ? current : next);
  });
  return <section id="home" ref={region} className="scroll-film" aria-label="Introduction">
    <div className="film-sticky">
      <div className="hero-poster" role="img" aria-label="Stylized 3D avatar of Goru Sanjay greeting the viewer" />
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
