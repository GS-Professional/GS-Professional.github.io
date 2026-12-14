import {profile} from './content.js';
import {loadMedia} from './media.js';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const stage=$('#stage'), player=$('#cinema'), video=$('video'), seek=$('input[type=range]');
const scenes=$('#scenes'), details=$('#profile');
const chapters = [
  [0, 'Earth'], [7.45, 'First light'], [11.63, 'First steps'], [15.45, 'School'],
  [19.24, 'College'], [23.05, 'B.Tech'], [27.69, 'Circuits'], [35.94, 'M.Tech']
];
const pad = n => String(n).padStart(2,'0');
const clock = s => '00:' + pad(Math.floor(Math.min(s,45)));
const node = (tag, cls, text='') => {
  const el=document.createElement(tag); el.className=cls; el.textContent=text; return el;
};
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motion) for(let i=0;i<95;i++){
  const dot = node('i','');
  const x=Math.random(), y=Math.random()*(1-x);
  const r=.5+Math.random()*1.4;
  dot.style.cssText='left:'+x*76+'%;top:'+y*80+'%;width:'+r+'px;height:'+r+'px;animation-delay:-'+Math.random()*5+'s';
  $('.stars').append(dot);
}
function renderProfile(){
  $('.lead').textContent=profile.bio;
  $('.interests').textContent=profile.interests;
  for (const [years, school, degree] of [...profile.education].reverse()){
    const line=node('div','school'), info=node('div','');
    info.append(node('strong','',school),node('p','',degree));
    line.append(node('span','',years),info);
    $('.schools').append(line);
  }
  for (const [name,values] of profile.toolkit) $('dl').append(node('dt','',name),node('dd','',values));
  for (const item of profile.projects) {
    const link=node('a','project');
    link.href=profile.github+'/'+item.repo;link.target='_blank';link.rel='noopener';
    const info=node('div','');
    info.append(node('strong','',item.title),node('small','',item.area));
    link.append(info,node('p','',item.description),$('.git svg').cloneNode(true));
    $('.projects').append(link);
  }
}
renderProfile();
let hideTimer, controller, pending=null, resume=false, loading;
function hasDialog(){ return scenes.open || details.open }
function wake(){
  clearTimeout(hideTimer);
  player.classList.remove('quiet');
  if (!video.paused && !hasDialog()) hideTimer=setTimeout(()=>player.classList.add('quiet'),2300);
}
function showDialog(el){
  if(el.open)return;
  resume=!player.hidden && !video.paused;
  video.pause();
  el.showModal(); el.scrollTop=0;
}
function closeDialog(el,continuePlay=true) {
  el.close();
  if (continuePlay && resume && !player.hidden) play();
  resume=false;
}
function showTab(id){
  $('#bio').hidden=id!=='bio';$('#work').hidden=id!=='work';
  for (const btn of all('.tabs button')) btn.setAttribute('aria-pressed',String(btn.dataset.tab===id));
  showDialog(details);
  details.scrollTop=0;
}
for(const btn of all('[data-tab]'))btn.onclick=()=>showTab(btn.dataset.tab);
for(const el of [scenes,details]){
  el.querySelector('.dismiss').onclick=()=>closeDialog(el);
  el.addEventListener('cancel',e=>{e.preventDefault();closeDialog(el)});
  el.onclick=e=>{
    const pos=el.getBoundingClientRect();
    if(e.target===el && (e.clientX<pos.left || e.clientX>pos.right || e.clientY<pos.top || e.clientY>pos.bottom))closeDialog(el);
  };
}
for(const [i,[time,name]] of chapters.entries()){
  for (const parent of ['.shots','.rail']){
    const btn=node('button','');
    const thumb=node('span','thumb');
    thumb.style.setProperty('--position',i*100/(chapters.length-1)+'%');
    btn.append(thumb);
    if(parent==='.rail')btn.append(node('span','number',pad(i+1)));
    else btn.append(node('span','stamp',clock(time)));
    btn.append(document.createTextNode(name));
    btn.setAttribute('aria-label','Play '+name+' at '+clock(time));
    btn.onclick=()=>{if(scenes.open)closeDialog(scenes,false);start(time)};
    $(parent).append(btn);
  }
}
$('#jump').onclick=$('#chapters').onclick=()=>showDialog(scenes);
function sound(){
  video.muted=!video.muted;
  document.body.classList.toggle('muted',video.muted);
  for(const btn of all('.sound')){
    btn.lastElementChild.textContent=video.muted?'Sound off':'Sound on';
    btn.setAttribute('aria-label',video.muted?'Unmute film':'Mute film');
  }
}
for (const btn of all('.sound'))btn.onclick=sound;
function waitForFilm(waiting){
  clearTimeout(loading);
  $('#buffer').hidden=true;
  if(waiting)loading=setTimeout(()=>{$('#buffer').hidden=false},320);
}
function failed(){
  waitForFilm(false);video.pause();
  $('#trouble').hidden=false;
  wake();
}
function play(){
  if(player.hidden || hasDialog())return;
  video.play().catch(err=>{
    if(err.name==='NotAllowedError'||err.name==='AbortError'){
      waitForFilm(false);wake();return;
    }
    failed();
  });
}
function jump(t) {
  pending=t;
  if(video.readyState>=1){
    video.currentTime=t; pending=null;
  }
  update();
}
function start(t=0){
  stage.inert=true;
  player.hidden=false;
  $('#trouble').hidden=true;
  wake();
  waitForFilm(true);
  if(!controller){
    controller=new AbortController();
    const signal=controller.signal;
    loadMedia(video,signal).then(()=>{
      if(signal.aborted)return;
      if(video.paused && !player.hidden && !hasDialog() && video.readyState===0)play();
    }).catch(()=>{if(!signal.aborted)failed()});
  }
  jump(t);
  if(video.getAttribute('src'))play();
  buttons();
}
function cover(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  video.pause();player.hidden=true;stage.inert=false;
  $('#watch').focus({preventScroll:true});
}
function update(){
  const t=pending??video.currentTime;
  seek.value=String(t);
  seek.style.setProperty('--at',Math.min(100,t/45*100)+'%');
  seek.setAttribute('aria-valuetext',clock(t)+' of 00:45');
  $('.time').textContent=clock(t)+' / 00:45';
  const current=chapters.filter(([time])=>time<=t).pop();
  $('#jump span').textContent=current?.[1]||'Earth';
}
function buttons(){
  const name=video.paused?'Play':'Pause';
  $('#toggle').setAttribute('aria-label',name);
  $('#toggle use').setAttribute('href',video.paused?'#start':'#pause');
  wake();
}
$('#watch').onclick=()=>start();
$('#exit').onclick=cover;
$('#toggle').onclick=()=>{video.paused?play():video.pause()};
$('#retry').onclick=()=>{
  const t=pending??video.currentTime;
  controller?.abort(); controller=null;
  video.removeAttribute('src'); video.load();start(t);
};
video.onclick=()=>{
  if(player.classList.contains('quiet') && matchMedia('(pointer:coarse)').matches) wake();
  else $('#toggle').click();
};
video.addEventListener('play',buttons);
video.addEventListener('pause',buttons);
video.addEventListener('loadedmetadata',()=>{if(pending!==null)jump(pending)});
video.addEventListener('timeupdate',update);
video.addEventListener('waiting',()=>waitForFilm(true));
video.addEventListener('playing',()=>{waitForFilm(false);buttons()});
video.addEventListener('canplay',()=>waitForFilm(false));
video.addEventListener('error',failed);
video.addEventListener('ended',()=>{cover();showTab('work')});
seek.oninput=()=>{jump(+seek.value);wake()};
player.onpointermove=e=>{if(e.pointerType!=='touch')wake()};
player.onfocusin=wake;
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
$('#fullscreen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(player.requestFullscreen)await player.requestFullscreen();
    else video.webkitEnterFullscreen?.();
  }catch{wake()}
};
if(!player.requestFullscreen && !video.webkitEnterFullscreen)$('#fullscreen').hidden=true;
document.onkeydown=e=>{
  if(hasDialog()||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='m'){sound();return}
  if(player.hidden){
    if(k===' ' && !e.target.closest('button,a,input')){e.preventDefault();start()}
    return;
  }
  wake();
  if(k==='escape')cover();
  if(k==='f')$('#fullscreen').click();
  if(k==='c')showDialog(scenes);
  if(k===' ' && !e.target.closest('button')){e.preventDefault();$('#toggle').click()}
  if(k==='arrowleft'||k==='arrowright'){
    e.preventDefault();jump(Math.max(0,Math.min(44.95,video.currentTime+(k==='arrowleft'?-5:5))));
  }
};
