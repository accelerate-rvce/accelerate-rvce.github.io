import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface ParallaxMediaProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  children?: React.ReactNode;
  strength?: number;
}

/**
 * Chande-style inner parallax: the frame stays fixed while the image drifts
 * inside it (scaled slightly to avoid exposed edges). Overlays stay pinned.
 */
export const ParallaxMedia: React.FC<ParallaxMediaProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  children,
  strength = 7
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={reduce ? undefined : { y, scale: 1.16 }}
        className={`absolute inset-0 w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
      {children}
    </div>
  );
};

export default ParallaxMedia;
