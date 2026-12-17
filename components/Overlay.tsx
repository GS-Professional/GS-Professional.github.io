'use client';
import { motion, useTransform, type MotionValue } from 'framer-motion';
export default function Overlay({progress, reduced, chapter}: {progress: MotionValue<number>; reduced: boolean; chapter: number}) {
  const opacity0 = useTransform(progress, [0, .14, .24], [1, 1, 0]);
  const y0 = useTransform(progress, [0, .24], [0, -45]);
  const opacity1 = useTransform(progress, [.21, .33, .49, .62], [0, 1, 1, 0]);
  const y1 = useTransform(progress, [.21, .41, .62], [42, 0, -42]);
  const opacity2 = useTransform(progress, [.60, .75, 1], [0, 1, 1]);
  const y2 = useTransform(progress, [.6, .82], [45, 0]);
  return <div className="film-copy wrap">
    <motion.div className="scene scene-intro" style={{opacity: reduced ? 1 : opacity0, y: reduced ? 0 : y0, pointerEvents: chapter === 0 || reduced ? 'auto' : 'none'}} aria-hidden={!reduced && chapter !== 0}>
      <div className="intro-kicker"><span className="status-dot"/>Software engineering &amp; applied AI</div>
      <h1>Goru<span className="hero-last">Sanjay<span className="hero-period">.</span></span></h1>
      <p>Building thoughtful software.<br/>Exploring intelligent systems.</p>
      <div className="hero-actions">
        <a className="primary-button" href="#work" tabIndex={chapter === 0 || reduced ? 0 : -1}>Explore my work <span className="arrow-ne" aria-hidden="true"/></a>
        <a className="text-link" href="https://github.com/GS-Professional" tabIndex={chapter === 0 || reduced ? 0 : -1}>GitHub <span className="arrow-ne" aria-hidden="true"/></a>
      </div>
    </motion.div>
    {!reduced && <>
      <motion.div className="scene scene-middle" style={{opacity: opacity1, y: y1}} aria-hidden={chapter !== 1}>
        <h2>From ideas<br/>to <em>systems.</em></h2>
        <p>Turning curiosity into software through design, algorithms, and rigorous engineering.</p>
      </motion.div>
      <motion.div className="scene scene-final" style={{opacity: opacity2, y: y2}} aria-hidden={chapter !== 2}>
        <h2>Where code<br/>meets <em>intelligence.</em></h2>
        <p>Exploring the intersection of computing, mathematics, and AI.</p>
      </motion.div>
    </>}
  </div>;
}
