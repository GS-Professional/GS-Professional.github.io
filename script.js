const $ = s => document.querySelector(s);
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function localTime() { $('#clock').textContent = clock.format(new Date()) + ' IST'; }
localTime();
setInterval(localTime,10000);

// Seeded for a stable night sky across reloads.
let seed = 193;
function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
for (let n = 0; n < 310; n++) {
  const star = document.createElement('i');
  const width = n < 16 ? 6+random()*10 : .65+random()*1.3;
  if (n < 16) star.className = 'star';
  star.style.cssText = `left:${random()*100}%;top:${random()*100}%;width:${width}px;height:${width}px;opacity:${.15+.7*random()}`;
  $('.field').append(star);
}

const { projects, journey, skills } = portfolio;
const icon = (name, style='') => `<svg class="${style}" aria-hidden="true"><use href="#${name}"/></svg>`;
const tags = items => `<div class="tags">${items.map(item=>`<span>${item}</span>`).join('')}</div>`;

// Parametric line drawings for the three project covers.
function drawing(index) {
  let curves = '';
  for (let n=0; n<46; n++) {
    const t=n/45;
    if (index%3 === 0) {
      curves += `<rect x="-108" y="-108" width="216" height="216" rx="44" transform="translate(${90*t-45} ${26-52*t}) rotate(${t*90-10})"/>`;
    } else if (index%3 === 1) {
      const y = 150*t-75;
      curves += `<path d="M-300 ${y} C-154 ${y-290} -116 ${y+320} 0 ${-y} S152 ${y+180} 300 ${-y-30}"/>`;
    } else {
      curves += `<ellipse rx="${54+26*t}" ry="140" transform="rotate(${t*180}) translate(0 ${48*t-24})"/>`;
    }
  }
  return `<div class="cover tone-${index%3}" aria-hidden="true">
    <svg viewBox="-240 -196 480 392"><g>${curves}</g></svg>
    <span>0${index+1} / ${projects[index].year}</span></div>`;
}

$('#projects').innerHTML = projects.map((p,i)=>`
  <article>
    ${drawing(i)}
    <h3><button data-project="${i}" aria-haspopup="dialog">${p.name} ${icon('arrow','up-right')}</button></h3>
    <p>${p.summary}</p>
    ${tags(p.tools)}
  </article>`).join('');
$('#timeline').innerHTML = journey.map((j,i)=>`
  <details ${i===0?'open':''}>
    <summary><span>${j.dates}</span><strong>${j.role}</strong><span>${j.place}</span><i></i></summary>
    <p>${j.detail}</p>
  </details>`).join('');
$('#skills').innerHTML = Object.entries(skills).map(([area,list])=>`
  <h3>${area}</h3>${tags(list)}`).join('');

const dialog = $('dialog');
function openDetail(content, resume=false) {
  dialog.classList.toggle('sheet',resume);
  $('#detail').innerHTML = content;
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclick = e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
};
function showProject(i) {
  const p = projects[i];
  openDetail(`
    <p class="eyebrow">${p.category} / ${p.year}</p>
    <h2 id="detail-title">${p.name}<em>.</em></h2>
    ${tags(p.tools)}
    <h3>The problem</h3><p>${p.problem}</p>
    <h3>What I built</h3><p>${p.approach}</p>
    <h3>What I learned</h3><p>${p.lesson}</p>
    <button class="pill outline" id="next">Next project ${icon('arrow')}</button>`);
  $('#next').onclick = () => {
    showProject((i+1)%projects.length);
    $('dialog form button').focus();
  };
}
document.querySelectorAll('[data-project]').forEach(button=>{
  button.onclick = () => showProject(Number(button.dataset.project));
});
function showResume() {
  openDetail(`
    <p class="eyebrow">Demo résumé</p>
    <h2 id="detail-title">${$('#name').textContent.slice(0,-1)}</h2>
    <p>${$('.role').textContent} · ${$('#email').textContent}</p>
    <h3>Experience &amp; education</h3>
    ${journey.map(j=>`<div><strong>${j.role} · ${j.place}</strong><small>${j.dates}</small><p>${j.detail}</p></div>`).join('')}
    <h3>Selected projects</h3>
    ${projects.map(p=>`<p><strong>${p.name}</strong> — ${p.summary}</p>`).join('')}
    <h3>Technical skills</h3><p>${Object.values(skills).flat().join(' · ')}</p>
    <button class="pill primary" id="print">${icon('paper')} Print / Save PDF</button>`,true);
  $('#print').onclick = () => window.print();
}
document.querySelectorAll('.resume').forEach(button => button.onclick = showResume);

let feedbackTimer;
$('#copy-email').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#email').textContent.trim());
    $('#feedback').textContent = 'Copied';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren($('#email'));
    $('#feedback').textContent = 'Select and copy';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(()=> $('#feedback').textContent='',2400);
};

const header = $('header');
const menu = $('.menu');
function showMenu(open) {
  header.classList.toggle('expanded',open);
  if (open) $('nav a').focus({preventScroll:true});
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.onclick = () => showMenu(!header.classList.contains('expanded'));
document.addEventListener('click',e => {
  if (!menu.contains(e.target)) showMenu(false);
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && header.classList.contains('expanded')) {
    showMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout',e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) showMenu(false);
});
const sections = [...document.querySelectorAll('main section')];
const links = document.querySelectorAll('nav a, .talk');
let previous;
function track() {
  header.classList.toggle('solid',scrollY>12);
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = end ? 'contact' : sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).at(-1)?.id;
  if (previous === active) return;
  previous = active;
  links.forEach(link=>{
    if (link.hash==='#'+active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',track,{passive:true});
addEventListener('resize',track);
track();
const reveal = new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('shown');
    reveal.unobserve(entry.target);
  }
},{rootMargin:'0px 0px -4% 0px'});
document.querySelectorAll('.chapter h2, article, details, .bio, .mail').forEach(el=>reveal.observe(el));
