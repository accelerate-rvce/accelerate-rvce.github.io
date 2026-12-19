import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

/** Thin scroll progress line pinned to the very top of the viewport. */
export const ScrollProgress: React.FC = () => {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 130, damping: 26, mass: 0.4 });

  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX: reduce ? scrollYProgress : scaleX }}
      aria-hidden="true"
    />
  );
};

export default ScrollProgress;
