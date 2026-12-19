'use client';
import { motion, useTransform, type MotionValue } from 'framer-motion';
export default function Overlay({progress, reduced, chapter}: {progress: MotionValue<number>; reduced: boolean; chapter: number}) {
  const opacity0 = useTransform(progress, [0, .16, .27], [1, 1, 0]);
  const y0 = useTransform(progress, [0, .24], [0, -45]);
  const opacity1 = useTransform(progress, [.27, .40, 1], [0, 1, 1]);
  const y1 = useTransform(progress, [.27, .46, 1], [32, 0, -9]);
  return <div className="film-copy wrap">
    <motion.div className="scene scene-intro" style={{opacity: reduced ? 1 : opacity0, y: reduced ? 0 : y0, pointerEvents: chapter === 0 || reduced ? 'auto' : 'none'}} aria-hidden={!reduced && chapter !== 0}>
      <h1>Hi, <span className="hero-last">Sanjay here<span className="hero-period">.</span></span></h1>
    </motion.div>
    {!reduced && <>
      <motion.div className="scene scene-middle" style={{opacity: opacity1, y: y1}} aria-hidden={chapter !== 1}>
        <h2>M.Tech at<br/><em>NITK Surathkal.</em></h2>
        <p>I’m studying Computational and Data Science and expect to graduate in 2028. I’m looking for software engineering roles.</p>
      </motion.div>
    </>}
  </div>;
}
