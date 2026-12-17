import { smooth, waveSway, type Scene, type AvatarRect } from './frames';

type Point = { x:number; y:number; z:number };
const TAU = Math.PI * 2;
const sphere: Point[] = Array.from({length:32}, (_, i) => {
  const y = 1 - (i + .5) * 2 / 32;
  const r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
  return { x:r*Math.cos(a), y, z:r*Math.sin(a) };
});
const edges: [number,number][] = [];
sphere.forEach((a,i)=>sphere.forEach((b,j)=>{
  if (j>i && Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.78) edges.push([i,j]);
}));

function aura(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,'#00000000');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}

/**
 * The greeting sprite is split at a transparent boundary. Only its hand and
 * upper wrist are sheared in narrow bands; the body, face and sleeve are fixed.
 * Gradual displacement goes to zero at the lower edge, so there is no joint seam.
 */
export function drawWave(ctx:CanvasRenderingContext2D,img:HTMLImageElement,r:AvatarRect,time:number){
  const sw=img.naturalWidth,sh=img.naturalHeight;
  const left=Math.round(sw*.63),joint=Math.round(sh*.57),amp=sw*.048*waveSway(time);
  const shift=(y:number)=>amp*smooth(Math.max(0,Math.min(1,(joint-y)/(sh*.31))));
  ctx.save();
  ctx.translate(r.x,r.y);
  ctx.scale(r.width/sw,r.height/sh);
  // These rectangles cover the fixed part of the source exactly once.
  ctx.drawImage(img,0,0,left,sh,0,0,left,sh);
  ctx.drawImage(img,left,joint,sw-left,sh-joint,left,joint,sw-left,sh-joint);
  const bands=24;
  for(let i=0;i<bands;i++){
    const a=Math.floor(joint*i/bands), b=Math.floor(joint*(i+1)/bands);
    const slope=(shift(b)-shift(a))/(b-a), intercept=shift(a)-slope*a;
    ctx.save();
    ctx.transform(1,0,slope,1,intercept,0);
    ctx.drawImage(img,left,a,sw-left,b-a,left,a,sw-left,b-a);
    ctx.restore();
  }
  ctx.restore();
}

/** An animated code panel and soft display light complement the coding pose. */
function drawCode(ctx:CanvasRenderingContext2D,r:AvatarRect,t:number){
  const x=r.x+r.width*.70,y=r.y+r.height*.34,w=r.width*.235,h=r.height*.135;
  const bob=Math.sin(t*1.7)*r.height*.006;
  ctx.save();ctx.translate(x,y+bob);
  aura(ctx,w*.5,h*.5,w*.95,'#5eb7ff18');
  ctx.fillStyle='#0a1629c9';ctx.strokeStyle='#91dcff65';ctx.lineWidth=Math.max(1,r.width*.0018);
  ctx.beginPath();ctx.roundRect(0,0,w,h,w*.075);ctx.fill();ctx.stroke();
  const rows=[.53,.72,.40,.66];
  rows.forEach((len,i)=>{
    const yy=h*(.22+i*.18),cursor=.72+.28*Math.sin(t*2.6+i*1.3);
    ctx.fillStyle=i===1?'#ffb77bd9':'#8de3ffc4';
    ctx.globalAlpha=.6+.4*cursor;
    ctx.fillRect(w*.115,yy,w*len,h*.035);
    ctx.fillRect(w*.055,yy,h*.025,h*.035);
  });
  ctx.globalAlpha=1;
  ctx.restore();
  // Ambient pulse at the laptop display, away from the avatar's face.
  aura(ctx,r.x+r.width*.61,r.y+r.height*.75,r.width*.14,`rgba(72,195,255,${.12+.045*Math.sin(t*2.2)})`);
}

/** The sphere is real time 3D geometry projected into the 2D canvas. */
export function drawOrb(ctx:CanvasRenderingContext2D,r:AvatarRect,t:number){
  const x=r.x+r.width*.837;
  const y=r.y+r.height*.402+Math.sin(t*1.75)*r.height*.008;
  const radius=r.width*.115,theta=t*.65,tilt=.28;
  const points=sphere.map(p=>{
    const xx=p.x*Math.cos(theta)+p.z*Math.sin(theta);
    const zz=-p.x*Math.sin(theta)+p.z*Math.cos(theta);
    const yy=p.y*Math.cos(tilt)-zz*Math.sin(tilt);
    const z=p.y*Math.sin(tilt)+zz*Math.cos(tilt);
    const k=3.4/(3.4-z);
    return {x:x+xx*radius*k,y:y+yy*radius*k,z};
  });
  aura(ctx,x,y,radius*2.2,'#479bff38');
  aura(ctx,x,y,radius*.85,'#62e3ff24');
  ctx.save();
  ctx.lineWidth=Math.max(.75,r.width*.0015);
  edges.forEach(([a,b])=>{
    const p=points[a],q=points[b],opacity=.14+.35*((p.z+q.z+2)/4);
    ctx.strokeStyle=`rgba(114,213,255,${opacity})`;
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
  });
  ctx.strokeStyle='#91ddff58';ctx.beginPath();ctx.ellipse(x,y,radius*1.23,radius*.35,-.34+t*.14,0,TAU);ctx.stroke();
  ctx.strokeStyle='#ffb87577';ctx.beginPath();ctx.ellipse(x,y,radius*1.2,radius*.43,.72+t*.11,0,TAU);ctx.stroke();
  points.sort((a,b)=>a.z-b.z).forEach((p,i)=>{
    ctx.fillStyle=i%7===0?'#ffb97d':'#c3f4ff';
    ctx.globalAlpha=.45+.55*((p.z+1)/2);
    ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.1,radius*(.025+.01*(p.z+1))),0,TAU);ctx.fill();
  });
  ctx.restore();
  aura(ctx,r.x+r.width*.84,r.y+r.height*.62,r.width*.085,'#6be2ff24');
}

export function renderAvatar(ctx:CanvasRenderingContext2D,img:HTMLImageElement,r:AvatarRect,scene:Scene,t:number){
  if(scene===0) drawWave(ctx,img,r,t);
  else ctx.drawImage(img,r.x,r.y,r.width,r.height);
  if(scene===1) drawCode(ctx,r,t);
  if(scene===2) drawOrb(ctx,r,t);
}
