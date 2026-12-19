'use client';
import { motion, useTransform, type MotionValue } from 'framer-motion';
export default function Overlay({progress, reduced, chapter}: {progress: MotionValue<number>; reduced: boolean; chapter: number}) {
  const opacity0 = useTransform(progress, [0, .13, .20], [1, 1, 0]);
  const y0 = useTransform(progress, [0, .24], [0, -45]);
  const opacity1 = useTransform(progress, [.20, .27, .50, .57], [0, 1, 1, 0]);
  const y1 = useTransform(progress, [.21, .41, .62], [42, 0, -42]);
  const opacity2 = useTransform(progress, [.57, .66, 1], [0, 1, 1]);
  const y2 = useTransform(progress, [.6, .82], [45, 0]);
  return <div className="film-copy wrap">
    <motion.div className="scene scene-intro" style={{opacity: reduced ? 1 : opacity0, y: reduced ? 0 : y0, pointerEvents: chapter === 0 || reduced ? 'auto' : 'none'}} aria-hidden={!reduced && chapter !== 0}>
      <h1>Hi, <span className="hero-last">Sanjay here<span className="hero-period">.</span></span></h1>
    </motion.div>
    {!reduced && <>
      <motion.div className="scene scene-middle" style={{opacity: opacity1, y: y1}} aria-hidden={chapter !== 1}>
        <h2>M.Tech at<br/><em>NITK Surathkal.</em></h2>
        <p>I’m studying Computational and Data Science and expect to graduate in 2028. I’m looking for software engineering roles.</p>
      </motion.div>
      <motion.div className="scene scene-final" style={{opacity: opacity2, y: y2}} aria-hidden={chapter !== 2}>
        <h2>AI for<br/><em>code review.</em></h2>
        <p>I built a Python tool that checks AI review comments against changed lines, related code and tests before a developer publishes them.</p>
      </motion.div>
    </>}
  </div>;
}
