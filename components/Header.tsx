'use client';
import { useState, useEffect } from 'react';
const links = [{id:'work',label:'Work'}, {id:'about',label:'About'}, {id:'contact',label:'Contact'}];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id === 'home' ? '' : entry.target.id);
      }
    }, { rootMargin: '-15% 0px -65% 0px' });
    for (const id of ['home', ...links.map(l=>l.id)]) {
      const el = document.getElementById(id); if (el) observer.observe(el);
    }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { observer.disconnect(); document.removeEventListener('keydown',onKey); };
  }, []);
  return <header className={"site-header" + (active ? " solid" : "")}>
    <nav className="nav wrap" aria-label="Main navigation">
      <a href="#home" className="brand" onClick={()=>setOpen(false)} aria-label="Goru Sanjay — home"><span>GS<span className="brand-period">.</span></span></a>
      <button className="menu-button" aria-expanded={open} aria-controls="nav-links" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'} <span aria-hidden="true">{open?'×':'☰'}</span></button>
      <div id="nav-links" className={'nav-links'+(open?' open':'')}>
        {links.map(link=><a key={link.id} href={'#'+link.id} aria-current={active===link.id?'location':undefined} onClick={()=>{setOpen(false);setActive(link.id)}}>{link.label}</a>)}
        <a className="nav-github" href="https://github.com/GS-Professional">GitHub <span className="arrow-ne" aria-hidden="true"/></a>
      </div>
    </nav>
  </header>;
}
