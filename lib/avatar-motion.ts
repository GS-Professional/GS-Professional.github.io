import { waveSway, approach, type AvatarRect } from './frames';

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


// Keep the doorway fixed in world space as the camera advances.
export function drawCampus(ctx: CanvasRenderingContext2D, campus: HTMLImageElement,
  walker: HTMLImageElement, w:number, h:number, compact:boolean, progress:number) {
  const walk=approach(progress);
  const size=(compact ? Math.min(h*.62,w*1.38) : Math.min(h*1.13,w*.98))*(1+.12*walk.distance);
  const cx=w*(compact?.5:.712);
  const door=compact ? Math.min(h*.455,h*.052+size*.715) : h*.655;
  const left=cx-size/2, top=door-size*.715;
  ctx.save();
  ctx.translate(left,top);
  ctx.scale(size,size);
  ctx.drawImage(campus,0,0,1,1);
  const x=.5+.095*(1-walk.distance);
  const y=walk.feet, height=walk.height;
  const cell=walker.naturalWidth/4;
  const col=walk.frame%4,row=Math.floor(walk.frame/4);
  ctx.globalAlpha=walk.opacity;
  ctx.fillStyle='#11091980';
  ctx.beginPath();ctx.ellipse(x,y,height*.22,height*.027,0,0,Math.PI*2);ctx.fill();
  ctx.translate(x,y);
  // Mirror the second stride so the planted foot alternates.
  if(row)ctx.scale(-1,1);
  ctx.drawImage(walker,col*cell+2,row*cell+1,cell-4,cell-2,-height/2,-height,height,height);
  ctx.restore();
}
