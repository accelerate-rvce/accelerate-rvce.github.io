import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

interface PillMarqueeProps {
  words?: string[];
  className?: string;
}

export const PillMarquee: React.FC<PillMarqueeProps> = ({ words, className = '' }) => {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const spring = useSpring(velocity, { stiffness: 120, damping: 20, mass: 0.45 });
  const skewX = useTransform(spring, (v) => Math.max(-5, Math.min(5, v / 260)));
  const y = useTransform(spring, (v) => Math.max(-4, Math.min(4, -v / 700)));

  const isWords = Array.isArray(words) && words.length > 0;
  const copy = (
    <div className="flex shrink-0 items-center gap-2 pr-2" aria-hidden="true">
      {isWords
        ? words!.map((w, i) => <i key={`${w}-${i}`}>{w}</i>)
        : Array.from({ length: 14 }).map((_, i) => <i key={i} />)}
    </div>
  );

  return (
    <div className={`pill-run ${isWords ? 'pill-run--words' : ''} ${className}`} aria-hidden="true">
      <motion.div
        className="pill-run__wrap"
        style={reduce ? undefined : { skewX, y }}
      >
        <div className="pill-run__track">
          {copy}
          {copy}
        </div>
      </motion.div>
    </div>
  );
};

export default PillMarquee;
