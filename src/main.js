import './style.css';

const scenes = [...document.querySelectorAll('.scene')];
const progress = document.querySelector('#progress');
const chapterNumber = document.querySelector('#chapter-number');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ticking = false;

function render() {
  const vh = innerHeight;
  const maxScroll = document.documentElement.scrollHeight - vh;
  progress.style.transform = `scaleY(${maxScroll > 0 ? scrollY / maxScroll : 0})`;
  let current = scenes[0];
  scenes.forEach(scene => {
    const rect = scene.getBoundingClientRect();
    if (rect.top <= vh * .5) current = scene;
    if (rect.bottom < 0 || rect.top > vh) return;
    const distance = Math.max(1, rect.height - vh);
    const p = Math.max(0, Math.min(1, -rect.top / distance));
    const motion = reduced ? 0 : p;
    const fadeIn = reduced ? 1 : Math.max(0, Math.min(1, 1 - rect.top / (vh * .6)));
    const fadeOut = reduced ? 1 : Math.min(1, Math.max(0, (1 - p) * 5));
    scene.style.setProperty('--scale', 1.02 + motion * .12);
    scene.style.setProperty('--earth-scale', 1 + motion * .45);
    scene.style.setProperty('--shift', `${motion * -2}%`);
    scene.style.setProperty('--earth-shift', `${motion * 7}%`);
    scene.style.setProperty('--content-y', `${(1 - fadeIn) * 30 - motion * 25}px`);
    scene.style.setProperty('--content-opacity', fadeIn * fadeOut);
  });
  chapterNumber.textContent = current.dataset.chapter;
  ticking = false;
}
function requestRender() { if (!ticking) { requestAnimationFrame(render); ticking = true; } }
addEventListener('scroll', requestRender, { passive: true });
addEventListener('resize', requestRender, { passive: true });
render();
