import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import MosaicField from './MosaicField';
import HoverTiles from './HoverTiles';
import PillMarquee from './PillMarquee';
import { hack4sdgPhotos } from '../data/hack4sdg';
import { events as seedEvents } from '../data/events';
import { projects as seedProjects } from '../data/projects';
import { members as seedMembers } from '../data/team';
import { useEvents, useMembers, useProjects, useRecruitmentOpen } from '../lib/data';
import logo from '../assets/logo.jpg';

const SWAP_COLORS = ['#22B6F4', '#ECECF2', '#4F7CF0', '#8B5CF6', '#E84BB8'];

const CAPTIONS: { num: string; name: string }[][] = [
  [
    { num: '01', name: 'HACK4SDG — Cohort' },
    { num: '02', name: 'Opening pitches' },
    { num: '03', name: 'Team introductions' },
    { num: '04', name: 'Prototype pitch' }
  ],
  [
    { num: '05', name: 'Whiteboard deep-dive' },
    { num: '06', name: 'Solo pitch' },
    { num: '07', name: 'Live audience Q&A' },
    { num: '08', name: 'Lost-and-found pitch' }
  ],
  [
    { num: '09', name: 'Building in public' },
    { num: '10', name: 'Finalists present' },
    { num: '11', name: 'GreenShift pitch' },
    { num: '12', name: 'Briefing the room' }
  ]
];

const PHOTO_SETS: number[][] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11]
];

const CARD_TONES = ['hero-h__card--cyan', 'hero-h__card--blue', 'hero-h__card--purple', 'hero-h__card--pink'];

const CYCLE_MS = 6000;
const SWAP_MS = 1020;

export const Hero: React.FC = () => {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);
  const visibleRef = useRef(true);
  const currentSetRef = useRef(0);
  const incomingRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const swapTimeoutRef = useRef<number | null>(null);

  const [currentSet, setCurrentSet] = useState(0);
  const [incomingSet, setIncomingSet] = useState<number | null>(null);

  const { data: eventList } = useEvents();
  const { data: projectList } = useProjects();
  const { data: memberList } = useMembers();
  const { data: recruitmentOpen } = useRecruitmentOpen();

  const memberCount = memberList.length || seedMembers.length;
  const eventCount = eventList.length || seedEvents.length;
  const projectCount = projectList.length || seedProjects.length;

  const sets = useMemo(
    () =>
      PHOTO_SETS.map((indexes, setIdx) =>
        indexes.map((photoIdx, slotIdx) => {
          const photo = hack4sdgPhotos[photoIdx % hack4sdgPhotos.length];
          const cap = CAPTIONS[setIdx]?.[slotIdx] ?? { num: `0${slotIdx + 1}`, name: 'Accelerate RVCE' };
          return { photo, ...cap };
        })
      ),
    []
  );

  // Preload every gallery image so the swap overlay never flashes a blank frame.
  useEffect(() => {
    hack4sdgPhotos.forEach((p) => {
      const img = new Image();
      img.src = p.src;
    });
  }, []);

  // Pause the cycle when the hero leaves the viewport.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Progress bar + automatic slide cycling.
  useEffect(() => {
    const fill = progressFillRef.current;
    if (reduce) {
      if (fill) fill.style.transform = 'scaleX(1)';
      return;
    }
    if (fill) fill.style.transform = 'scaleX(0)';

    let raf = 0;
    let lastT = 0;
    let cancelled = false;
    elapsedRef.current = 0;

    const finishSwap = (next: number) => {
      swapTimeoutRef.current = window.setTimeout(() => {
        if (cancelled) return;
        currentSetRef.current = next;
        setCurrentSet(next);
        setIncomingSet(null);
        incomingRef.current = null;
        elapsedRef.current = 0;
        if (fill) fill.style.transform = 'scaleX(0)';
        swapTimeoutRef.current = null;
      }, SWAP_MS);
    };

    const frame = (t: number) => {
      if (cancelled) return;
      raf = requestAnimationFrame(frame);
      if (!lastT) lastT = t;
      const dt = Math.min(100, t - lastT);
      lastT = t;

      const paused = incomingRef.current !== null || !visibleRef.current || document.hidden;
      if (paused) return;

      elapsedRef.current += dt;
      const p = Math.min(1, elapsedRef.current / CYCLE_MS);
      if (fill) fill.style.transform = `scaleX(${p.toFixed(4)})`;

      if (p >= 1) {
        const next = (currentSetRef.current + 1) % sets.length;
        incomingRef.current = next;
        setIncomingSet(next);
        finishSwap(next);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (swapTimeoutRef.current) window.clearTimeout(swapTimeoutRef.current);
    };
  }, [reduce, sets.length]);

  const currentSlides = sets[currentSet];
  const incomingSlides = incomingSet !== null ? sets[incomingSet] : null;

  const enter = (delay: number, duration = 0.9, y = 22) =>
    reduce
      ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: [0.16, 1, 0.3, 1] as const }
        };

  return (
    <section className="hero-h" aria-label="Accelerate — The Computer Science Club of RVCE">
      <div className="hero-h__stage" ref={stageRef}>
        {/* Animated crisp mosaic fields */}
        <MosaicField variant="cyan" className="hero-h__field hero-h__field--a" />
        <MosaicField variant="violet" className="hero-h__field hero-h__field--b" />
        <div className="hero-h__dark" aria-hidden="true" />
        <div className="hero-h__dark hero-h__dark--col" aria-hidden="true" />
        <MosaicField variant="cyan" className="hero-h__field hero-h__field--c" />

        {/* Right-bottom running pill strip */}
        <div className="hero-h__pills" aria-hidden="true">
          <PillMarquee className="hero-h__pill-run" />
        </div>

        {/* Auto-cycle progress bar */}
        <div className="hero-h__progress" role="progressbar" aria-label="Next hero moment" aria-valuemin={0} aria-valuemax={100}>
          <span ref={progressFillRef} />
        </div>

        {/* Scroll indicator */}
        <div className="hero-h__scroll-col">
          <a href="#next" className="hero-h__scroll">
            <span>Scroll more</span>
            <span className="hero-h__dots" aria-hidden="true">
              <i /><i /><i />
            </span>
          </a>
        </div>

        {/* Four staircase cards that stick into a single row on scroll */}
        {currentSlides.map((slide, i) => {
          const incoming = incomingSlides?.[i];
          return (
            <div className={`hero-h__col hero-h__col--${i + 1}`} key={i}>
              <figure className={`hero-h__card ${CARD_TONES[i]}`}>
                <motion.div
                  className="hero-h__media"
                  initial={reduce ? { clipPath: 'inset(0% 0 0 0)' } : { clipPath: 'inset(100% 0 0 0)' }}
                  animate={{ clipPath: 'inset(0% 0 0 0)' }}
                  transition={{ duration: reduce ? 0 : 1.15, delay: reduce ? 0 : 0.06 + i * 0.085, ease: [0.16, 1, 0.3, 1] }}
                >
                  <img
                    src={slide.photo.src}
                    alt={slide.photo.caption}
                    className={`hero-h__img ${i === 2 ? 'hero-h__img--lead' : ''}`}
                    draggable={false}
                  />
                  <HoverTiles src={slide.photo.src} disabled={incomingSet !== null} />

                  {incoming && (
                    <div className="hero-h__swap" key={`swap-${incomingSet}-${i}`} aria-hidden="true">
                      {SWAP_COLORS.map((color, ci) => (
                        <span
                          key={color + ci}
                          className="hero-h__swap-layer"
                          style={{ backgroundColor: color, animationDelay: `${ci * 55}ms` }}
                        />
                      ))}
                      <img src={incoming.photo.src} alt="" className="hero-h__swap-img" draggable={false} />
                    </div>
                  )}
                </motion.div>

                <motion.figcaption
                  className="hero-h__cap"
                  initial={reduce ? { clipPath: 'inset(0 0% 0 0)' } : { clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0% 0 0)' }}
                  transition={{ duration: reduce ? 0 : 0.85, delay: reduce ? 0 : 0.42 + i * 0.075, ease: [0.87, 0, 0.13, 1] }}
                >
                  <span className="hero-h__cap-num">{slide.num}</span>
                  <span className="hero-h__cap-name">
                    <span key={currentSet} className="hero-h__cap-in">{slide.name}</span>
                  </span>
                </motion.figcaption>
              </figure>
            </div>
          );
        })}

        {/* Left intro column + recap tile */}
        <div className="hero-h__intro-col">
          <div className="hero-h__intro">
            <motion.div
              {...enter(0.32, 0.8, 18)}
              className="hero-h__intro-copy"
            >
              <p className="hero-h__intro-kicker">The Computer Science Club · RVCE</p>
              <div className="hero-h__intro-text">
                <p>Est. 2023<br />Bengaluru, IN</p>
                <p>Innovate · Connect · Inspire</p>
                <p>{memberCount} members · {eventCount} events · {projectCount} projects</p>
              </div>
            </motion.div>
            <motion.div {...enter(0.42, 0.8, 18)}>
              <Link to="/events/hack4sdg" className="hero-h__recap" aria-label="View the HACK4SDG event recap">
                <img src={hack4sdgPhotos[0]?.src} alt="" loading="lazy" />
                <span>Event recap</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Right panel: mark, status, lead copy, actions, giant title */}
        <div className="hero-h__panel">
          <motion.div className="hero-h__panel-top" {...enter(0.22, 0.7, 14)}>
            <span className="hero-h__mark-wrap">
              <img src={logo} alt="Accelerate RVCE" className="hero-h__mark" />
            </span>
            <span className="pill-chip hero-h__status">
              <span
                className={`hero-h__status-dot ${recruitmentOpen ? 'is-open' : ''}`}
                aria-hidden="true"
              />
              {recruitmentOpen ? 'Recruitment open' : 'Community active'}
            </span>
          </motion.div>

          <div className="hero-h__headline">
            <h1 className="hero-h__title">
              <span className="hero-h__title-mask">
                <motion.span
                  className="hero-h__title-line"
                  initial={reduce ? { y: 0 } : { y: '112%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: reduce ? 0 : 1.05, delay: reduce ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  Where
                </motion.span>
              </span>
              <span className="hero-h__title-mask">
                <motion.span
                  className="hero-h__title-line"
                  initial={reduce ? { y: 0 } : { y: '112%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: reduce ? 0 : 1.05, delay: reduce ? 0 : 0.27, ease: [0.16, 1, 0.3, 1] }}
                >
                  Curiosity
                </motion.span>
              </span>
              <span className="hero-h__title-mask">
                <motion.span
                  className="hero-h__title-line hero-h__title-line--small"
                  initial={reduce ? { y: 0 } : { y: '112%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: reduce ? 0 : 1.05, delay: reduce ? 0 : 0.36, ease: [0.16, 1, 0.3, 1] }}
                >
                  Becomes <em>Creation.</em>
                </motion.span>
              </span>
            </h1>
            <span className="hero-h__year">(<em>Est.</em> 2023)</span>
          </div>

          <motion.div className="hero-h__above" {...enter(0.36, 0.85, 20)}>
            <p className="hero-h__lead">
              A community of builders, thinkers, and innovators pushing the boundaries
              of computer science through experimentation, collaboration, and technology.
            </p>
            <div className="hero-h__actions">
              <Link to="/about" className="pill-btn pill-btn--solid">
                Explore Accelerate <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/projects" className="pill-btn">
                Discover Our Work <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
