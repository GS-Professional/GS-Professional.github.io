import { waveSway, approach, turnPose, type AvatarRect } from './frames';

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


// The two 24px glass panels sit between the fixed transom and the top step.
export const entrance = { left:603, top:831, width:48, height:67 };

function drawHall(ctx:CanvasRenderingContext2D){
  const light=ctx.createLinearGradient(0,831,0,898);
  light.addColorStop(0,'#ffc361'); light.addColorStop(.42,'#92502d');
  light.addColorStop(.72,'#542d26'); light.addColorStop(1,'#ffc16a');
  ctx.fillStyle=light; ctx.fillRect(603,831,48,67);
  ctx.fillStyle='#ffcf80';ctx.fillRect(617,851,20,30);
  ctx.fillStyle='#fff4bb';
  for(let i=0;i<3;i++)ctx.fillRect(615+i*3,835+i*6,24-i*6,1.5);
  for(const side of [-1,1]){
    ctx.fillStyle='#582719';
    for(const x of [13,19])ctx.fillRect(626+side*x,860-x,2,12+x);
    ctx.strokeStyle='#ffe2a789';ctx.lineWidth=.65;
    ctx.beginPath();ctx.moveTo(627+side*24,898);ctx.lineTo(627+side*7,881);ctx.stroke();
  }
}

function drawDoors(ctx:CanvasRenderingContext2D, campus:HTMLImageElement, open:number){
  const {left,top,width,height}=entrance;
  ctx.save();
  ctx.beginPath();ctx.rect(left,top,width,height);ctx.clip();
  const half=width/2;
  for(const side of [-1,1]){
    const x=side<0?left:left+half;
    ctx.drawImage(campus,x,top,half,height,x+side*half*open,top,half,height);
  }
  ctx.restore();
}

function placement(w:number,h:number,compact:boolean,progress:number){
  const walk=approach(progress);
  const size=(compact ? Math.min(h*.62,w*1.38) : Math.min(h*1.13,w*.98))*walk.zoom;
  const cx=w*(compact?.5:.712);
  const door=compact ? Math.min(h*.445,h*.052+size*.715) : h*.655;
  return {walk,size,cx,door};
}

export function drawCampus(ctx: CanvasRenderingContext2D, campus: HTMLImageElement,
  walker: HTMLImageElement, w:number, h:number, compact:boolean, progress:number) {
  const {walk,size,cx,door}=placement(w,h,compact,progress);
  ctx.save();
  ctx.translate(cx,door);
  ctx.scale(size/1254,size/1254);
  ctx.translate(-627,-898);
  ctx.drawImage(campus,0,0,1254,1254);
  drawHall(ctx);
  if(!walk.inside)drawDoors(ctx,campus,walk.opening);
  if(progress<.38){ctx.restore();return;}
  ctx.save();
  if(walk.inside){
    ctx.beginPath();ctx.rect(603,831,48,67);ctx.clip();
  }
  drawWalker(ctx,walker,walk);
  ctx.restore();
  if(walk.inside)drawDoors(ctx,campus,walk.opening);
  ctx.restore();
}

function drawWalker(ctx:CanvasRenderingContext2D,walker:HTMLImageElement,walk:ReturnType<typeof approach>){
  const cell=walker.naturalWidth/4;
  const col=walk.frame%4,row=Math.floor(walk.frame/4);
  const {height,x,feet}=walk;
  ctx.translate(x,feet);
  ctx.fillStyle='#11091980';
  ctx.beginPath();ctx.ellipse(0,0,height*.20,height*.022,0,0,Math.PI*2);ctx.fill();
  if(row)ctx.scale(-1,1);
  ctx.drawImage(walker,col*cell+2,row*cell+1,cell-4,cell-2,-height/2,-height*.985,height,height);
}

// Follow the gap between the large sprites, including the elbow and the bag.
const split = 'M500 0 L555 400 L555 530 L514 715 L515 880 L545 910 L545 1150 L475 1536';
// The middle elbow extends past the last figure's hand. Follow the gap
// instead of cutting the three high-resolution poses into equal columns.
const rearSplit = 'M843 0 L843 232 L873 298 L871 338 L836 422 L830 740 L816 1254';
const centres = [0,250,718,185,610,1047];
// Keep the greeting face until the head turns. The neckline of each pose
// follows its shirt collar, leaving the arms and backpack on the body layer.
const necklines = [
  '',
  'M0 244 H196 L200 204 H278 L289 215 H512 V1536 H0 Z',
  'M510 254 H655 L661 204 H735 L745 216 H1024 V1536 H510 Z',
  'M0 202 H132 L122 148 H195 L207 180 H425 V1254 H0 Z',
];
// Feather only the neck in source pixels. Cache the masks so scrolling
// never needs to allocate an intermediate canvas or soften facial details.
const portraitCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
function featherNeck(source:HTMLImageElement, start:number, end:number){
  const cached=portraitCache.get(source);
  if(cached)return cached;
  const layer=document.createElement('canvas');
  layer.width=source.naturalWidth;
  layer.height=end;
  const ctx=layer.getContext('2d');
  if(!ctx)return source;
  ctx.drawImage(source,0,0);
  const alpha=ctx.createLinearGradient(0,start,0,end);
  alpha.addColorStop(0,'black');
  alpha.addColorStop(1,'transparent');
  ctx.globalCompositeOperation='destination-in';
  ctx.fillStyle=alpha;
  ctx.fillRect(0,0,layer.width,end);
  portraitCache.set(source,layer);
  return layer;
}

function drawPortrait(ctx:CanvasRenderingContext2D,pose:number,greeting:HTMLImageElement,angles:HTMLImageElement){
  ctx.save();
  if(pose===1){
    ctx.clip(new Path2D('M100 0 H370 V210 H290 L284 237 Q247 273 202 242 L196 235 H100 Z'));
    ctx.drawImage(featherNeck(greeting,422,463),190,0,420,463,130,3,226.8,250.02);
  }else if(pose===2){
    ctx.clip(new Path2D('M540 0 H830 V214 H743 L743 229 Q712 260 660 245 L655 240 H540 Z'));
    ctx.drawImage(featherNeck(angles,765,835),0,0,887,835,555,3,262,835*262/887);
  }else{
    ctx.clip(new Path2D('M30 0 H260 V178 H205 L135 221 H30 Z'));
    ctx.drawImage(angles,887,0,887,887,59,2,204,204);
  }
  ctx.restore();
}

export function drawTurn(ctx:CanvasRenderingContext2D,sheet:HTMLImageElement,lift:HTMLImageElement,
  greeting:HTMLImageElement,angles:HTMLImageElement,r:AvatarRect,w:number,h:number,p:number){
  const {walk,size,cx,door}=placement(w,h,r.compact,p);
  const {pullback:t,pose}=turnPose(p);
  const scale=size/1254;
  const x=(r.x+.435*r.width)*(1-t)+(cx+(walk.x-627)*scale)*t;
  const top=(r.y+.02*r.height)*(1-t)+(door+(walk.feet-898-.96*walk.height)*scale)*t;
  const height=r.height*2.58*(1-t)+walk.height*.96*scale*t;
  ctx.save();
  ctx.translate(x,top);
  if(pose<=2){
    const unit=height/1504;
    ctx.scale(unit,unit);
    ctx.translate(-centres[pose],-15);
    ctx.clip(new Path2D(split+(pose===1?' H0 V0 Z':' H1024 V0 Z')));
    ctx.save();
    ctx.clip(new Path2D(necklines[pose]));
    ctx.drawImage(lift,0,0);
    ctx.restore();
    drawPortrait(ctx,pose,greeting,angles);
  }else{
    const unit=height/1235;
    ctx.scale(unit,unit);
    ctx.translate(-centres[pose],-7);
    if(pose===3){
      ctx.beginPath();
      ctx.rect(0,0,425,1254);
      ctx.clip();
    }else{
      ctx.clip(new Path2D(rearSplit+(pose===4?' H425 V0 Z':' H1254 V0 Z')));
    }
    ctx.save();
    if(pose===3)ctx.clip(new Path2D(necklines[pose]));
    ctx.drawImage(sheet,0,0);
    ctx.restore();
    if(pose===3)drawPortrait(ctx,pose,greeting,angles);
  }
  ctx.restore();
}
