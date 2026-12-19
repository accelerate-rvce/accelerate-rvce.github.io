import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

/**
 * Scroll-driven paper butterfly: waits off-screen during the hero, then
 * drifts across the viewport along a curved path as the page scrolls.
 * Faceted wings match the editorial blueprint system; the flap is CSS so the
 * silhouette stays crisp at every size.
 */
export const Butterfly: React.FC = () => {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.7 });

  const x = useTransform(
    smooth,
    [0, 0.06, 0.17, 0.29, 0.41, 0.53, 0.65, 0.77, 0.89, 1],
    ['104vw', '92vw', '84vw', '72vw', '78vw', '58vw', '46vw', '28vw', '14vw', '20vw']
  );
  const y = useTransform(
    smooth,
    [0, 0.06, 0.17, 0.29, 0.41, 0.53, 0.65, 0.77, 0.89, 1],
    ['16vh', '22vh', '46vh', '34vh', '62vh', '50vh', '68vh', '40vh', '66vh', '30vh']
  );
  const rotate = useTransform(
    smooth,
    [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1],
    [-12, 8, -6, 10, -9, 7, -7, 5]
  );
  const scale = useTransform(smooth, [0, 0.06, 0.5, 0.9, 1], [0.72, 1, 1.04, 0.96, 0.84]);
  const opacity = useTransform(scrollYProgress, [0, 0.04, 0.08, 0.9, 0.97, 1], [0, 0, 1, 1, 0.55, 0]);

  if (reduce) return null;

  return (
    <motion.div className="butterfly" style={{ x, y, rotate, scale, opacity }} aria-hidden="true">
      <div className="butterfly__inner">
        <svg className="butterfly__svg" viewBox="0 0 140 110" fill="none">
          <defs>
            <linearGradient id="bfly-left" x1="8" y1="10" x2="68" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#22B6F4" />
              <stop offset="0.52" stopColor="#4F7CF0" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="bfly-right" x1="8" y1="10" x2="68" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#E84BB8" />
              <stop offset="0.48" stopColor="#8B5CF6" />
              <stop offset="1" stopColor="#22B6F4" />
            </linearGradient>
          </defs>

          <g className="butterfly__wing butterfly__wing--l">
            <path
              d="M68 51 L46 13 L10 11 L22 40 L46 53 Z"
              fill="url(#bfly-left)"
              stroke="rgba(236,236,242,0.6)"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <path d="M46 13 L38 35 L22 40 L10 11 Z" fill="rgba(255,255,255,0.16)" />
            <path
              d="M65 55 L27 54 L12 80 L34 97 L61 75 Z"
              fill="url(#bfly-left)"
              fillOpacity="0.88"
              stroke="rgba(236,236,242,0.45)"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path d="M27 54 L36 73 L12 80 Z" fill="rgba(8,8,13,0.2)" />
            <path
              d="M68 51 L46 13 M64 55 L27 54 M62 56 L34 97"
              stroke="rgba(8,8,13,0.38)"
              strokeWidth="0.8"
            />
            <path d="M46 13 L38 35 L65 53" stroke="rgba(236,236,242,0.35)" strokeWidth="0.6" />
          </g>

          <g transform="translate(140 0) scale(-1 1)">
            <g className="butterfly__wing butterfly__wing--r">
              <path
                d="M68 51 L46 13 L10 11 L22 40 L46 53 Z"
                fill="url(#bfly-right)"
                stroke="rgba(236,236,242,0.6)"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <path d="M46 13 L38 35 L22 40 L10 11 Z" fill="rgba(255,255,255,0.16)" />
              <path
                d="M65 55 L27 54 L12 80 L34 97 L61 75 Z"
                fill="url(#bfly-right)"
                fillOpacity="0.88"
                stroke="rgba(236,236,242,0.45)"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
              <path d="M27 54 L36 73 L12 80 Z" fill="rgba(8,8,13,0.2)" />
              <path
                d="M68 51 L46 13 M64 55 L27 54 M62 56 L34 97"
                stroke="rgba(8,8,13,0.38)"
                strokeWidth="0.8"
              />
              <path d="M46 13 L38 35 L65 53" stroke="rgba(236,236,242,0.35)" strokeWidth="0.6" />
            </g>
          </g>

          <path
            d="M70 44 C74 44 75 49 75 57 L74 80 L70 94 L66 80 L65 57 C65 49 66 44 70 44 Z"
            fill="#ECECF2"
            stroke="#08080D"
            strokeWidth="0.8"
          />
          <path d="M67 57 L73 57 M67 67 L73 67 M68 78 L72 78" stroke="#08080D" strokeWidth="0.8" opacity="0.55" />
          <circle cx="70" cy="37" r="3.4" fill="#08080D" stroke="#ECECF2" strokeWidth="1.1" />
          <path
            d="M67 34 C62 25 56 20 48 18 M73 34 C78 25 84 20 92 18"
            stroke="#ECECF2"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="48" cy="18" r="1.4" fill="#22B6F4" />
          <circle cx="92" cy="18" r="1.4" fill="#E84BB8" />
        </svg>
      </div>
    </motion.div>
  );
};

export default Butterfly;
