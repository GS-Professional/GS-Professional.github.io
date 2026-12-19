'use client';
import { useState, useEffect } from 'react';
const links = [{id:'projects',label:'Projects'}, {id:'about',label:'About'}, {id:'achievements',label:'Achievements'}, {id:'contact',label:'Contact'}];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const sections = ['home', ...links.map(link=>link.id)].map(id=>document.getElementById(id));
    const update = () => {
      const marker = Math.max(100, window.innerHeight * .28);
      let current = '';
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= marker) current = section.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = 'contact';
      setActive(current === 'home' ? '' : current);
    };
    update();
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('scroll',update); window.removeEventListener('resize',update); document.removeEventListener('keydown',onKey); };
  }, []);
  return <header className={"site-header" + (active ? " solid" : "")}>
    <nav className="nav wrap" aria-label="Main navigation">
      <a href="#home" className="brand" onClick={()=>setOpen(false)} aria-label="Goru Sanjay — home"><span>GS<span className="brand-period">.</span></span></a>
      <button className="menu-button" aria-expanded={open} aria-controls="nav-links" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'} <span aria-hidden="true">{open?'×':'☰'}</span></button>
      <div id="nav-links" className={'nav-links'+(open?' open':'')}>
        {links.map(link=><a key={link.id} href={'#'+link.id} aria-current={active===link.id?'location':undefined} onClick={()=>{setOpen(false);setActive(link.id)}}>{link.label}</a>)}
      </div>
    </nav>
  </header>;
}
