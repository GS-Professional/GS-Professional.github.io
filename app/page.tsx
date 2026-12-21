import AchievementArt from '@/components/AchievementArt';
import Header from '@/components/Header';
import ScrollyCanvas from '@/components/ScrollyCanvas';
import Projects from '@/components/Projects';
import { profile, skills, achievements, contacts } from '@/lib/portfolio';

export default function Home(){
  return <>
    <a href="#projects" className="a11y-skip">Skip to projects</a>
    <Header/>
    <main>
      <ScrollyCanvas/>
      <div className="body-stage">
        <Projects/>
        <section id="about" className="section about-section wrap">
          <div className="section-heading"><div><div className="eyebrow">About me</div><h2>Goru <em>Sanjay.</em></h2></div><p>{profile.summary}</p></div>
          <div className="about-grid">
            <div className="education-panel"><h3>Education</h3>{profile.education.map(e=><div className="edu" key={e.degree}><span className="edu-period">{e.period} · CGPA {e.cgpa}/10</span><h4>{e.degree} <span>· {e.field}</span></h4><p>{e.institution}</p>
            </div>)}
              <section className="coursework" aria-labelledby="coursework-title">
                <h3 id="coursework-title">Coursework</h3>
                <ul>{profile.coursework.map(course=><li key={course}>{course}</li>)}</ul>
              </section>
            </div>
            <div className="focus-panel"><h3>Technical skills</h3>
              {skills.map(([label,value])=><div className="focus-row" key={label}><h4>{label}</h4><p>{value}</p></div>)}
              <div className="focus-row interests"><h4>Beyond the keyboard</h4><p>I enjoy cricket, carrom and reverse engineering Android APKs to spot trackers.</p></div></div>
          </div>
        </section>
        <section id="achievements" className="section achievements wrap" aria-labelledby="achievement-title">
          <h2 className="eyebrow" id="achievement-title">Achievements</h2>
          {achievements.map(({group,cards})=><div className="result-group" key={group}>
            <h3>{group}</h3>
            {group==='Competitive programming' && <p className="solved">I’ve solved <strong>over 500 programming problems</strong> across Codeforces, LeetCode and other platforms.</p>}
            <div className="result-grid">
              {cards.map(({title,art,accent,text})=><article key={title} className={'project result '+accent}>
                <AchievementArt art={art}/>
                <div className="project-copy"><h4>{title}</h4>
                  <p>{text.split('**').map((part,i)=>i%2 ? <strong key={i}>{part}</strong> : part)}</p>
                </div>
              </article>)}
            </div>
          </div>)}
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
    <footer className="footer wrap"><a className="brand" href="#home" aria-label="Back to top">GS<span className="brand-period">.</span></a><a href="#home">Back to top ↑</a></footer>
  </>;
}
