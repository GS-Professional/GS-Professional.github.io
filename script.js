import {profile} from './content.js';
import {universe} from './sculpture.js';

const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const chapters=['Prologue','Origins','Projects','Toolkit','Epilogue'];
const sections=all('main section');
const {education,toolkit,projects,github}=profile;
const two=n=>String(n).padStart(2,'0');
const arrow='<svg class="external" aria-hidden="true"><use href="#arrow"/></svg>';
const reduceQuery=matchMedia('(prefers-reduced-motion:reduce)');
const pointer={x:0,y:0};
let reduce=reduceQuery.matches, project=0, chapter=0;
let playing=false, part=0, elapsed=0, paused=false, tickAt=0, audio, gain, sound=false;

$('#bio').textContent=profile.bio;
$('#education').innerHTML=education.map(([dates,place,degree])=>
  `<div class="school"><small>${dates}</small><h3>${place}</h3><p>${degree}</p></div>`).join('');
$('#focus').textContent=profile.interests;
$('#stack').innerHTML=toolkit.map(([name,list])=>`<dt>${name}</dt><dd>${list}</dd>`).join('');
$('#github').href=github;
$('#resume article').innerHTML=`
  <h2>${profile.name}</h2>
  <a href="${github}" target="_blank" rel="noopener">github.com/GS-Professional</a>
  <p>${profile.bio}</p>
  <h3>Education</h3>
  ${[...education].reverse().map(([dates,place,degree])=>`<p><strong>${place}</strong> · ${dates}<br>${degree}</p>`).join('')}
  <h3>Projects</h3>
  ${projects.map(p=>`<p><a href="${github}/${p.repo}" target="_blank" rel="noopener">${p.title}</a> · ${p.area}<br>${p.description}</p>`).join('')}
  <h3>Technical stack</h3>
  <p>${toolkit.map(([name,list])=>`<strong>${name}</strong> · ${list}`).join('<br>')}</p>`;
$('.project-steps').innerHTML=projects.map((p,i)=>`<button aria-label="${p.title}">${two(i+1)}</button>`).join('');
function selectProject(i){
  project=(i+projects.length)%projects.length;
  const p=projects[project];
  $('#project').innerHTML=`
    <h2 id="project-title">${p.title}</h2><small>${p.area}</small>
    <p>${p.description}</p><a class="text-link" href="${github}/${p.repo}" target="_blank" rel="noopener">View repository ${arrow}</a>`;
  if(!reduce)$('#project').animate([{opacity:0,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:520,easing:'ease-out'});
  all('.project-steps button').forEach((button,j)=>button.setAttribute('aria-pressed',j===project));
}
selectProject(0);
all('.project-steps button').forEach((button,i)=>button.onclick=()=>{stop();selectProject(i)});
$('#prev-project').onclick=()=>{stop();selectProject(project-1)};
$('#next-project').onclick=()=>{stop();selectProject(project+1)};
$('#project').onclick=stop;
$('nav').innerHTML=chapters.map((label,i)=>`<a href="#${sections[i].id}"><small>${two(i+1)}</small>${label}</a>`).join('');
$('.timeline').innerHTML=chapters.map(label=>`<button aria-label="Go to ${label}" title="${label}"></button>`).join('');
const segments=all('.timeline button'),nav=all('nav a');
const motion=$('#motion');
function setMotion(value){
  reduce=value;
  document.documentElement.classList.toggle('reduced',value);
  document.documentElement.classList.toggle('enabled',!value);
  motion.setAttribute('aria-pressed',value);
}
setMotion(reduce);
motion.onclick=()=>setMotion(!reduce);
reduceQuery.onchange=()=>setMotion(reduceQuery.matches);
function openPanel(panel){
  stop();
  panel.showModal();
  panel.scrollTop=0;
}
$('#menu').onclick=$('.location').onclick=()=>openPanel($('#index'));
$('#cv').onclick=()=>openPanel($('#resume'));
$('#print').onclick=()=>window.print();
all('.close').forEach(button=>button.onclick=()=>button.closest('dialog').close());
all('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const {left,right,top,bottom}=dialog.getBoundingClientRect();
  if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dialog.close();
}));

// Native scroll snap remains usable for touch, wheel and browser navigation.
function go(i,manual=true){
  if(manual)stop();
  if($('#index').open)$('#index').close();
  const target=sections[Math.max(0,Math.min(i,sections.length-1))];
  target.scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'});
  if(manual && location.protocol!=='file:')history.replaceState(null,'','#'+target.id);
}
nav.forEach((link,i)=>link.onclick=e=>{e.preventDefault();go(i)});
segments.forEach((button,i)=>button.onclick=()=>go(i));
$('.logo').onclick=e=>{e.preventDefault();go(0)};
$('#forward').onclick=()=>go(chapter+1);
$('#back').onclick=()=>go(chapter-1);
$('.explore').onclick=()=>go(1);
function updateChapter(i){
  chapter=i;
  document.body.classList.toggle('start',!i);
  $('.location b').textContent=two(i+1);
  $('.location span').textContent=chapters[i];
  $('#back').disabled=i===0;
  $('#forward').disabled=i===sections.length-1;
  segments.forEach((button,j)=>{
    button.style.setProperty('--progress',j<=i?1:0);
    button.setAttribute('aria-current',i===j);
    if(j===i)nav[j].setAttribute('aria-current','location');
    else nav[j].removeAttribute('aria-current');
  });
  chord(i);
}
const cuts=[{scene:0,length:6},{scene:1,length:14},
  ...projects.map((_,i)=>({scene:2,work:i,length:9})),{scene:3,length:13},{scene:4,length:8}];
function stop(preserve=false){
  paused=preserve===true && playing;
  if(!playing)return;
  playing=false;
  document.body.classList.remove('playing');
  $('#playback use').setAttribute('href','#play');
  $('#playback').setAttribute('aria-label','Play film from here');
  updateChapter(chapter);
}
function cut(){
  const shot=cuts[part];
  elapsed=0;
  if(!shot){stop();return}
  if(shot.scene!==chapter)go(shot.scene,false);
  if(shot.work!==undefined)selectProject(shot.work);
}
function play(restart){
  if(playing) return stop(true);
  playing=true;
  tickAt=performance.now();
  const resume=paused&&!restart;
  paused=false;
  if(!resume)part=restart?0:cuts.findIndex(shot=>shot.scene===chapter && (chapter!==2||shot.work===project));
  document.body.classList.add('playing');
  $('#playback use').setAttribute('href','#pause');
  $('#playback').setAttribute('aria-label','Pause film');
  if(!resume)cut();
}
$('#play-film').onclick=()=>play(true);
$('#playback').onclick=()=>play(false);
$('.replay').onclick=()=>{stop();play(true)};
addEventListener('wheel',stop,{passive:true});
addEventListener('touchmove',stop,{passive:true});
addEventListener('keydown',event=>{
  if($('dialog[open]')||event.altKey||event.ctrlKey||event.metaKey)return;
  if(['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    const step=event.key==='ArrowRight'?1:-1;
    if(chapter===2&&event.target.closest('.picker')){stop();selectProject(project+step)}
    else go(chapter+step);
  } else if(event.key===' '&&!event.target.closest('button,a')){
    event.preventDefault();play(false);
  } else if(['PageUp','PageDown','ArrowDown','ArrowUp','Home','End','Escape','Tab'].includes(event.key))stop();
});
addEventListener('pointermove',e=>{
  pointer.x=e.clientX/innerWidth*2-1; pointer.y=e.clientY/innerHeight*2-1;
});

// The score is opt-in. Each chapter retunes a quiet bank of oscillators.
const voices=[];
function chord(i){
  if(!audio)return;
  const root=[55,65.406,49,61.735,55][i];
  voices.forEach((voice,n)=>voice.frequency.setTargetAtTime(root*[1,2,3,4.005,5.99,8][n],audio.currentTime,.7));
}
$('#sound').onclick=async()=>{
  try{
    if(!audio){
      audio=new AudioContext();
      gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
      for(let i=0;i<6;i++){
        const osc=audio.createOscillator(),volume=audio.createGain();
        const lfo=audio.createOscillator(),depth=audio.createGain();
        volume.gain.value=.17/(1+i*.43);
        lfo.frequency.value=.052+i*.019;depth.gain.value=volume.gain.value*.8;
        lfo.connect(depth).connect(volume.gain);lfo.start();
        osc.connect(volume).connect(gain);osc.start();voices.push(osc);
      }
      chord(chapter);
    }
    await audio.resume();
    sound=!sound;
    gain.gain.setTargetAtTime(sound ? .42 : 0,audio.currentTime,.3);
    $('#sound').setAttribute('aria-pressed',sound);
    $('.sound-label').textContent=sound?'Sound on':'Sound off';
  }catch{$('#sound').textContent='Audio unavailable'}
};
document.addEventListener('visibilitychange',()=>{
  tickAt=performance.now();
  if(document.hidden)audio?.suspend();
  else if(sound)audio?.resume();
});

const draw=universe($('canvas'));
let lastTime=0,lastProgress=0,staticKey='';
const blocks=all('.title-block,.story,.ending');
function animate(now){
  requestAnimationFrame(animate);
  if(now-lastTime<24)return;
  const dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;
  if($('dialog[open]'))return;
  const h=innerHeight;
  let progress=0;
  sections.forEach((section,i)=>{
    const bounds=section.getBoundingClientRect();
    if(bounds.top<=0)progress=i+Math.max(0,1-bounds.bottom/h);
  });
  progress=Math.max(0,Math.min(4,progress));
  const current=Math.round(progress);
  if(chapter!==current){paused=false;updateChapter(current)}
  if(playing&&!document.hidden){
    const shot=cuts[part];
    elapsed+=Math.max(0,now-tickAt)/1000;
    tickAt=now;
    if(chapter===shot.scene){
      const fraction=elapsed/shot.length;
      const amount=chapter===2?(project+fraction)/projects.length:fraction;
      segments[chapter].style.setProperty('--progress',amount);
    }
    if(elapsed>=shot.length){part++;cut()}
  }
  const view=[progress,project,innerWidth,innerHeight].join('/');
  if(reduce && staticKey===view)return;
  staticKey=reduce?view:'';
  if(progress!==lastProgress || reduce){
    blocks.forEach((block,i)=>{
      const distance=Math.min(1,Math.abs(progress-i));
      block.style.opacity=reduce?1:Math.max(0,1-distance*1.95);
      block.style.transform=reduce?'none':'scale('+(1+(progress>i ? .19 : -.14)*distance)+')';
    });
  }
  draw(now,progress,project,reduce,pointer,(progress-lastProgress)/dt);
  lastProgress=progress;
}
updateChapter(0);
requestAnimationFrame(animate);
