import { achievements } from '@/lib/portfolio';

type Art = (typeof achievements)[number]['cards'][number]['art'];
const marks = {
  contest: 'cficon', editor: 'leetcode', paper: 'jee', test: 'nta',
  sheet: 'oly', proof: 'oly', medal: 'am',
};

function Illustration({art}: {art: Art}){
  const logo = <span className="emblem"><img src={'/marks/'+marks[art]+'.png'} alt="" loading="lazy"/></span>;
  switch(art){
    case 'contest':
      return <div className="mini-window">
        <div className="mini-title">{logo}Codeforces</div>
        <div className="standings">{['A','B','C','D','E'].map((letter,i)=><span key={letter}>{letter}<b>{i<4?'✓':'···'}</b></span>)}</div>
      </div>;
    case 'editor':
      return <div className="mini-window">
        <div className="mini-title">{logo}LeetCode</div>
        <div className="snippet"><i/><i/><i/><i/></div><b className="accepted">✓ Accepted</b>
      </div>;
    case 'paper':
      return <div className="exam-paper">{logo}<div className="formula">∫ f(x) dx</div><div className="pencil"/></div>;
    case 'test':
      return <div className="mini-window">{logo}<div className="exam-grid">
        <div className="snippet"><i/><i/><i/></div>
        <div className="answers">{['A','B','C','D'].map(a=><b key={a}>{a}</b>)}</div>
      </div></div>;
    case 'sheet':
      return <div className="answer-sheet"><div className="mini-title">{logo}IOQM</div>
        <div className="bubbles">{Array.from({length:32},(_,i)=><i key={i}/>)}</div><div className="pencil"/></div>;
    case 'proof':
      return <div className="proof-board">{logo}<div className="construction"><i/><i/><i/></div><span>∠ABC</span></div>;
    case 'medal':
      return <div className="award"><i/><i/><div className="coin">{logo}</div></div>;
  }
}

export default function AchievementArt({art}: {art: Art}){
  return <div className={'result-art '+art} aria-hidden="true"><div className="illustration"><Illustration art={art}/></div></div>;
}
