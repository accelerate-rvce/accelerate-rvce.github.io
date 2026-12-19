import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'p' | 'div';

interface TiltHeadingProps {
  as?: HeadingTag;
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  align?: 'left' | 'center';
  /** Max rotation in degrees while scrolling (Chande "hinge" tilt). */
  maxTilt?: number;
}

const TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  div: motion.div
} as const;

/**
 * Display heading that behaves like Chande's `chande-tilt` / line reveal:
 * - each line slides up from a mask when it enters the viewport
 * - the whole block tilts with scroll velocity, springing back to rest
 */
export const TiltHeading: React.FC<TiltHeadingProps> = ({
  as = 'h2',
  lines,
  className = '',
  lineClassName = '',
  align = 'left',
  maxTilt = 3.2
}) => {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const spring = useSpring(velocity, { stiffness: 140, damping: 11, mass: 0.55 });
  const rotate = useTransform(spring, (v) => {
    if (reduce) return 0;
    const deg = (v / 1000) * 1.15;
    return Math.max(-maxTilt, Math.min(maxTilt, deg));
  });

  const Tag = TAGS[as];

  return (
    <Tag
      className={className}
      style={{
        transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
        willChange: 'transform'
      }}
    >
      <motion.span className="block" style={{ rotate }}>
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <motion.span
              className={`block ${lineClassName}`}
              initial={reduce ? { y: 0 } : { y: '112%' }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.9, delay: i * 0.075, ease: [0.16, 1, 0.3, 1] }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
};

export default TiltHeading;
