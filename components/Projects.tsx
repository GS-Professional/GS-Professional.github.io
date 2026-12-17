import { projects, type Artwork } from '@/lib/portfolio';

function ProjectArt({ artwork }: { artwork: Artwork }) {
  if (artwork === 'review') return <div className="project-art review-art" aria-hidden="true"><div className="review-window"><div className="window-top"><i/><i/><i/><span>Review context</span></div><div className="code-grid"><div><span className="code-num">01</span><i style={{width:'72%'}}/></div><div><span className="code-num">02</span><i style={{width:'48%'}}/></div><div className="changed"><span className="code-num">03 +</span><i style={{width:'83%'}}/></div><div><span className="code-num">04</span><i style={{width:'58%'}}/></div><div><span className="code-num">05</span><i style={{width:'68%'}}/></div></div><div className="review-note"><span className="note-check">✓</span><div><b>Evidence verified</b><small>Source citation · changed line</small></div></div></div></div>;
  if (artwork === 'memory') return <div className="project-art memory-art" aria-hidden="true"><div className="memory-orbit"><div className="orbit-ring r1"/><div className="orbit-ring r2"/><div className="orbit-ring r3"/><div className="memory-core">M<span>.</span></div><div className="orbit-node n1">INDEX.md</div><div className="orbit-node n2">projects/</div><div className="orbit-node n3">sessions/</div><div className="orbit-node n4">knowledge/</div></div></div>;
  if (artwork === 'board') return <div className="project-art board-art" aria-hidden="true"><div className="board-grid"><div className="board-tool"><b>✎</b><span>□</span><span>○</span><span>↶</span></div><div className="board-box bb1">Idea</div><div className="board-arrow ba1">⟶</div><div className="board-box bb2">Prototype</div><div className="board-arrow ba2">↘</div><div className="board-box bb3">Build</div><div className="board-cursor bc1">↖ <span>Collaborator</span></div><div className="board-cursor bc2">↖</div></div></div>;
  return <div className="project-art quiz-art" aria-hidden="true"><div className="quiz-window"><div className="quiz-top"><span>Live session</span><i/></div><div className="quiz-question"><div/><div/></div><div className="quiz-options"><span>A</span><span>B</span><span>C</span><span>D</span></div><div className="quiz-bars"><i style={{height:'42%'}}/><i style={{height:'73%'}}/><i style={{height:'57%'}}/><i style={{height:'95%'}}/></div></div></div>;
}

export default function Projects(){
  return <section id="work" className="section wrap">
    <div className="section-heading"><div><div className="eyebrow">Selected projects</div><h2>Ideas in <em>practice.</em></h2></div><p>Software and AI systems I’m exploring, building, and refining. Every project links to its source code.</p></div>
    <div className="projects-grid">
      {projects.map(project=><article className="project" key={project.repo}>
        <a className="art-link" href={'https://github.com/GS-Professional/'+project.repo} aria-label={'View '+project.title+' repository'}><ProjectArt artwork={project.artwork}/><span className="project-arrow" aria-hidden="true"><span className="arrow-ne"/></span></a>
        <div className="project-copy">
          <div className="project-category">{project.category}</div>
          <h3><a href={'https://github.com/GS-Professional/'+project.repo}>{project.title}</a></h3>
          <p>{project.description}</p>
          <div className="stack">{project.stack.map(item=><span key={item}>{item}</span>)}</div>
          <details className="project-details"><summary>Technical highlights</summary><ul>{project.highlights.map(item=><li key={item}>{item}</li>)}</ul></details>
        </div>
      </article>)}
    </div>
    <div className="all-projects"><a className="secondary-button" href="https://github.com/GS-Professional?tab=repositories">All repositories <span className="arrow-ne" aria-hidden="true"/></a></div>
  </section>;
}
