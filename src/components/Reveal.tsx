import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/** Scroll-reveal wrapper with a soft rise + settle. Animations collapse under reduced motion. */
export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, y = 26, className }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y, scale: reduce ? 1 : 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={
        reduce
          ? { duration: 0 }
          : { duration: 0.78, delay, ease: [0.16, 1, 0.3, 1] }
      }
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
