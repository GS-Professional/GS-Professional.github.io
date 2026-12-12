// Three.js provides world transforms, geometry and the perspective camera.
// The point and line rasterizer draws straight to Canvas 2D, including on
// phones or embedded browsers with WebGL turned off.
import * as THREE from './vendor/three.module.min.js';
import {coast} from './land.js';

export function universe(canvas) {
  const ctx=canvas.getContext('2d');
  const {sin,cos,PI,sqrt,min,max,abs}=Math, tau=2*PI;
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(48,1,.1,100);
  const mvp=new THREE.Matrix4(), point=new THREE.Vector3();
  const landscape=document.querySelector('#landscape');
  let width,height,ratio,small,px=0,py=0,clock=0,last=0;
  let seed=153;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const clamp=n=>min(1,max(0,n));
  function smooth(x){const t=clamp(x);return t*t*(3-2*t)}
  const stars=Array.from({length:1400},()=>[random()*2-1,random()*2-1,random(),random()]);
  const sparks=stars.slice(0,135);
  function resize(){
    width=innerWidth;height=innerHeight;
    small=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)').matches;
    ratio=min(devicePixelRatio,1.7,2300/width);
    canvas.width=width*ratio;canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize',resize);
  // A camera dolly moves through groups spaced 16 world units apart.
  const worlds=Array.from({length:5},(_,index)=>{
    const group=new THREE.Group();
    scene.add(group);
    group.position.z=-index*16-6;
    return group;
  });
  function cloud(parent,coords,color,size,opacity=1){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    const points=new THREE.Points(geometry,new THREE.PointsMaterial({color,size,opacity,transparent:true}));
    parent.add(points);
    return points;
  }
  function line(parent,coords,color,opacity) {
    const path=new THREE.Line(new THREE.BufferGeometry().setFromPoints(coords),
      new THREE.LineBasicMaterial({color,opacity,transparent:true}));
    parent.add(path);
    return path;
  }
  function sphere(lon,lat,r=1){
    const a=(lon-80)*PI/180,b=lat*PI/180;
    return new THREE.Vector3(r*sin(a)*cos(b),r*sin(b),r*cos(a)*cos(b));
  }
  const earth=worlds[1];
  const continents=[];
  for(let i=0;i<coast.length;i+=2) continents.push(...sphere(coast[i]/10,coast[i+1]/10).toArray());
  cloud(earth,continents,'#ffcf88',2.05);
  for(let j=-75;j<=75;j+=15){
    line(earth,Array.from({length:121},(_,i)=>sphere(i*3,j)),'#fbb470',.19);
  }
  for(let j=0;j<360;j+=15){
    line(earth,Array.from({length:61},(_,i)=>sphere(j,i*3-90)),'#fbb470',.19);
  }
  const towns=[sphere(86.44,23.8,1.01),sphere(74.79,13.01,1.01)];
  const path=Array.from({length:70},(_,i)=>towns[0].clone().lerp(towns[1],i/69).multiplyScalar(1+.19*sin(i/69*PI)));
  line(earth,path,'#fff4c2',.91);

  // Four 3D studies for the project reel. Each uses its own topology.
  const gallery=worlds[2];
  const pieces=[];
  const gold=['#ffe4a9','#ffab48','#be5621'];
  const ice=['#cbf8ff','#65ddea','#4782a6'];
  for(let i=0;i<4;i++){
    const group=new THREE.Group();
    gallery.add(group);pieces.push(group);
    for(let layer=0;layer<3;layer++){
      const positions=[];
      for(let n=0;n<4400;n++){
        const t=random()*tau, a=random()*tau;
        const spread=layer*.024*(random()-.5);
        if(i===0){
          // Three lobes winding around a common axis.
          const curve=(2+.88*cos(3*t))*.32;
          const d=curve+(.12+spread)*cos(a);
          positions.push(d*cos(2*t),d*sin(2*t),.4*sin(3*t)+(.12+spread)*sin(a));
        } else if(i===1){
          const u=(random()-.5)*1.53,v=(random()-.5)*1.53;
          const level=Math.floor(random()*6);
          positions.push(u,(level-2.5)*.265+.065*cos(u*5+level)*sin(v*4)+spread,v);
        } else if(i===2){
          const side=n%2?PI:0,r=.45+.045*sin(a)+spread,angle=2*t+side;
          positions.push(r*cos(angle),t/PI-1,r*sin(angle));
          if(n%70===0) line(group,[-1,1].map(k=>new THREE.Vector3(k*r*cos(angle),t/PI-1,k*r*sin(angle))),'#ffbf68',.28);
        } else {
          const u=(random()-.5)*1.65,v=(random()-.5)*1.65;
          const y=.65*Math.exp(-4*(u*u+v*v))+.22*sin(6*u)*cos(6*v)+.11*cos(10*u+6*v);
          positions.push(u, y-.33+layer*.1+spread,v);
        }
      }
      cloud(group,positions,(i%2?ice:gold)[layer],1.5-layer*.18,.94-layer*.13);
    }
  }
  const vortex=worlds[3];
  for(let j=0;j<3;j++){
    const dust=[];
    for(let i=0;i<5800;i++){
      const r=.29+random()**1.8*.86, t=random()*tau;
      const a=t+r*4;
      dust.push(r*sin(a),sin(t*6+r*6)*.05+(random()-.5)*.16*r,r*cos(a));
    }
    cloud(vortex,dust,gold[j],1.52-j*.15,.9);
  }
  for(let j=0;j<9;j++){
    const angle=j*PI/9;
    line(vortex,Array.from({length:145},(_,i)=>{
      const a=i/144*tau;
      return new THREE.Vector3(.27*cos(a),.27*sin(a)*cos(angle),.27*sin(a)*sin(angle));
    }),'#fff3ca',.58);
  }
  const arc=worlds[4];
  for(let j=0;j<3;j++){
    const horizon=[];
    for(let i=0;i<4700;i++){
      const a=(random()-.5)*2.6,r=2.8+random()**4*.09;
      horizon.push(r*sin(a),r*cos(a)-2.8,random()*.12);
    }
    cloud(arc,horizon,gold[j],1.3,.55);
  }

  function glow(x,y,r,color,strength){
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(.34,color+'52');gradient.addColorStop(1,color+'00');
    ctx.fillStyle=gradient;ctx.globalAlpha=clamp(strength);
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function project(v,obj){
    point.copy(v).applyMatrix4(obj.matrixWorld).project(camera);
    return [(point.x+1)*width/2,(1-point.y)*height/2];
  }
  function drawObject(obj,opacity,globe,scale){
    const mat=obj.material;
    const coords=obj.geometry.attributes.position.array;
    mvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(obj.matrixWorld);
    const m=mvp.elements;
    const color=mat.color.getStyle();
    ctx.globalAlpha=opacity*mat.opacity;
    ctx.strokeStyle=ctx.fillStyle=color;
    const size=mat.size*scale;
    const lines=obj.isLine;
    if(lines) ctx.beginPath();
    let pen=false;
    for(let i=0;i<coords.length;i+=3){
      const x=coords[i],y=coords[i+1],z=coords[i+2];
      const w=m[3]*x+m[7]*y+m[11]*z+m[15];
      if(w<.1 || (globe && w>m[15]-.20)){pen=false;continue}
      const u=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/w)*width*.5;
      const v=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)*height*.5;
      if(lines){
        if(pen)ctx.lineTo(u,v);else ctx.moveTo(u,v);
        pen=true;
      } else {
        const s=size*6/w;
        ctx.fillRect(u-s/2,v-s/2,s,s);
      }
    }
    if(lines)ctx.stroke();
  }
  function backdrop(progress,velocity){
    const start=smooth(1-progress*1.7);
    landscape.style.opacity=start;
    ctx.globalCompositeOperation='lighter';
    if(start>0){
      for(const [x,y,z,s] of sparks){
        const t=(z+clock*(.022+s*.025))%1;
        const u=width*(.5+x*.55)+sin(t*9+z*40)*22+px*s*14;
        const v=height*(1.1-t*.9);
        const alpha=sin(t*PI)**2*start*(.4+.4*sin(clock*1.5+y*10));
        if(s>.76)glow(u,v,3+s*4,'#ff751b',alpha*.73);
        ctx.globalAlpha=alpha;ctx.fillStyle='#ffc581';ctx.fillRect(u,v,s*2+.3,s*2+.3);
      }
    }
    // Project the star field at varying depths. Velocity lengthens the trails.
    if(start===1)return;
    for(const [x,y,z,s] of stars){
      const depth=1-((z+clock*.006+progress*1.1)%1);
      const u=x*width*.52/depth,v=y*height*.52/depth;
      if(abs(u)>width*.55||abs(v)>height*.55) continue;
      const f=clamp(abs(velocity)*.10);
      ctx.globalAlpha=(1-start)*(.14+.52*s)*min(1,(1-depth)*3);
      ctx.strokeStyle=s>.6?'#fff2d9':'#c7ebff';ctx.lineWidth=.5+s;
      const cx=width*.5+px*15,cy=height*.5+py*14;
      ctx.beginPath();ctx.moveTo(cx+u,cy+v);ctx.lineTo(cx+u*(1+f)+.6,cy+v*(1+f)+.6);ctx.stroke();
    }
  }
  let selected=0,swap=1,old=0;
  return function draw(now,progress,current,reduce,pointer,velocity){
    const dt=min(.15,(now-last)/1000);last=now;
    if(current!==selected){old=selected;selected=current;swap=0}
    swap=reduce?1:min(1,swap+dt*1.5);
    if(!reduce)clock+=dt;
    px=reduce?0:px+(pointer.x-px)*.065;
    py=reduce?0:py+(pointer.y-py)*.065;
    if(reduce){progress=Math.round(progress);velocity=0}
    ctx.clearRect(0,0,width,height);
    backdrop(progress,velocity);
    camera.position.set(0,0,-16*progress);
    camera.updateMatrixWorld();
    const i=Math.round(progress);
    if(!i)return;
    const opacity=1-smooth((abs(i-progress)-.01)*2.35);
    if(!opacity)return;
    const world=worlds[i];
    const cx=i===4?.5:small?.5:.737;
    const compact=small && height<=810 && width<=760;
    const cy=i===4 ? .79 : small ? (compact ? .20 : min(.226,285/height)) : .50;
    const unit=height/(12*Math.tan(camera.fov*PI/360));
    const radius=i===4?max(width*.52,height*.62):small?min(width*.30,height*(compact ? (height<=690 ? .084 : .108) : .137),154):min(height*.326,width*.193);
    // An off-axis frustum keeps the globe circular when it sits beside the text.
    camera.setViewOffset(width,height,(.5-cx)*width,(.5-cy)*height,width,height);
    world.scale.setScalar(radius/unit);
    const x=cx*width,y=cy*height;
    ctx.lineWidth=small ? .62 : .8;
    if(i===1){
      world.rotation.set(.28+py*.16,-.035+.19*sin(clock*.28)+px*.29,.15);
      glow(x,y,radius*1.52,'#d9772a',opacity*.32);
      ctx.beginPath();ctx.arc(x,y,radius*1.03,0,tau);
      ctx.globalAlpha=.6*opacity;ctx.strokeStyle='#ffce8a';ctx.stroke();
    }else if(i===2){
      pieces.forEach((group,j)=>{
        group.visible=j===current || (swap<1&&j===old);
        const mix=j===current?smooth(swap):1-smooth(swap);
        group.scale.setScalar(.25+.75*mix);
        group.rotation.set([.35,.47,.15,.51][j]+py*.39,clock*.32+px*.6+(1-mix)*PI,j===2?-.54:.12);
      });
      glow(x,y,radius*1.75,current%2?'#268ba8':'#ea812b',opacity*.25);
    }else if(i===3){
      world.rotation.set(.46+py*.32,clock*.17,-.36+px*.32,'ZXY');
      glow(x,y,radius*.58,'#ffb05f',opacity*.7);
    }else{
      glow(x,y,radius*.47,'#fd902f',opacity*.65);
      glow(x,y,radius*.12,'#fff7ce',opacity);
    }
    world.updateMatrixWorld();
    world.traverseVisible(obj=>{
      if(!obj.material)return;
      const weight=i===2?(obj.parent===pieces[selected]?swap:1-swap):1;
      drawObject(obj,opacity*weight,i===1,min(1.48,max(.65,radius/242)));
    });
    if(i===1 && progress<1.22){
      const pos=project(path[Math.floor((clock*.38%1)*69)],world);
      glow(...pos,9,'#ffe3aa',opacity);
      towns.forEach((v,j)=>{
        const [u,b]=project(v,world);
        glow(u,b,14,'#ffb854',opacity);
        ctx.fillStyle='#fff6da';ctx.globalAlpha=opacity;ctx.beginPath();ctx.arc(u,b,3,0,tau);ctx.fill();
        const side=j?-1:1;
        ctx.strokeStyle='#fff4dbad';ctx.beginPath();ctx.moveTo(u,b);ctx.lineTo(u+side*19,b-10);ctx.lineTo(u+side*34,b-10);ctx.stroke();
        ctx.font=(small?'10':'13')+'px Text, sans-serif';
        ctx.textAlign=j?'right':'left';
        const name=j?'Surathkal':'Dhanbad';
        ctx.globalCompositeOperation='source-over';ctx.shadowBlur=6;ctx.shadowColor='#000';
        const labelX=u+side*40;
        ctx.lineWidth=3;ctx.strokeStyle='#0b0c0eed';
        ctx.strokeText(name,labelX,b-6);ctx.fillText(name,labelX,b-6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';
      });
    }
  };
}
