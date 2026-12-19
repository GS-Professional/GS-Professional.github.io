import { waveSway, type Scene, type AvatarRect } from './frames';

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

/** Cut through the wrist only. The overlapping joint stays covered during rotation. */
export function drawWave(ctx:CanvasRenderingContext2D,img:HTMLImageElement,r:AvatarRect,time:number){
  const angle = .145 * waveSway(time);
  if (!angle) { ctx.drawImage(img,r.x,r.y,r.width,r.height); return; }
  ctx.save();
  ctx.translate(r.x,r.y);
  ctx.scale(r.width/480,r.height/480);
  // The diagonal follows transparent space between the thumb and shoulder.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0,0); ctx.lineTo(302,0); ctx.lineTo(302,211);
  ctx.lineTo(365,254); ctx.lineTo(480,254); ctx.lineTo(480,480);
  ctx.lineTo(0,480); ctx.closePath(); ctx.clip();
  ctx.drawImage(img,0,0,480,480);
  ctx.restore();
  ctx.translate(400,253); ctx.rotate(angle); ctx.translate(-400,-253);
  ctx.beginPath();
  ctx.moveTo(302,0); ctx.lineTo(480,0); ctx.lineTo(480,261);
  ctx.lineTo(423,261); ctx.lineTo(420,267); ctx.lineTo(383,267); ctx.lineTo(376,261); ctx.lineTo(365,261); ctx.lineTo(302,211); ctx.closePath(); ctx.clip();
  ctx.drawImage(img,0,0,480,480);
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
  const opacity=ctx.globalAlpha;
  const rows=[.53,.72,.40,.66];
  rows.forEach((len,i)=>{
    const yy=h*(.22+i*.18),cursor=.72+.28*Math.sin(t*2.6+i*1.3);
    ctx.fillStyle=i===1?'#ffb77bd9':'#8de3ffc4';
    ctx.globalAlpha=opacity*(.6+.4*cursor);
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
  const opacity=ctx.globalAlpha;
  points.sort((a,b)=>a.z-b.z).forEach((p,i)=>{
    ctx.fillStyle=i%7===0?'#ffb97d':'#c3f4ff';
    ctx.globalAlpha=opacity*(.45+.55*((p.z+1)/2));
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
