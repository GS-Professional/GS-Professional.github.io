import Header from '@/components/Header';
import ScrollyCanvas from '@/components/ScrollyCanvas';
import Projects from '@/components/Projects';
import { profile, focus, achievements, contacts } from '@/lib/portfolio';

export default function Home(){
  return <>
    <a href="#work" className="a11y-skip">Skip to projects</a>
    <Header/>
    <main>
      <ScrollyCanvas/>
      <div className="body-stage">
        <Projects/>
        <section id="about" className="section about-section wrap">
          <div className="section-heading"><div><div className="eyebrow">About me</div><h2>Goru <em>Sanjay.</em></h2></div><p>{profile.summary}</p></div>
          <div className="about-grid">
            <div className="education-panel"><h3>Education</h3>{profile.education.map(e=><div className="edu" key={e.degree}><span className="edu-period">{e.period} · CGPA {e.cgpa}/10</span><h4>{e.degree} <span>· {e.field}</span></h4><p>{e.institution}</p></div>)}</div>
            <div className="focus-panel"><h3>What I’m exploring</h3>{focus.map(item=><div className="focus-row" key={item.title}><h4>{item.title}</h4><p>{item.detail}</p></div>)}</div>
          </div>
          <section className="achievements" aria-labelledby="achievements">
            <h3 id="achievements">Achievements</h3>
            <p className="draft-note">Draft · Results and dates are pending verification.</p>
            <dl>{achievements.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}</dl>
          </section>
        </section>
        <section id="contact" className="contact-section wrap">
          <div className="contact-content"><div className="eyebrow">Connect</div><h2>Let’s build<br/><em>something useful.</em></h2>
            <div className="connections">
              <a href={profile.github}>GitHub <span className="arrow-ne" aria-hidden="true"/></a>
              {contacts.map(({label,value,prefix}) => value
                ? <a key={label} href={prefix+value}>{label} <span className="arrow-ne" aria-hidden="true"/></a>
                : <span key={label}>{label} <small>Coming soon</small></span>)}
            </div></div>
          <div className="contact-mark" aria-hidden="true">GS<span>.</span></div>
        </section>
      </div>
    </main>
    <footer className="footer wrap"><a className="brand" href="#home" aria-label="Back to top">GS<span className="brand-period">.</span></a><span>Goru Sanjay · Personal portfolio</span><a href="#home">Back to top ↑</a></footer>
  </>;
}
