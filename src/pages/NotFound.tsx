import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';

export const NotFound: React.FC = () => {
  useEffect(() => { document.title = '404 — Accelerate RVCE'; }, []);
  return (
    <div className="relative bg-brand-black min-h-screen flex items-center overflow-hidden blueprint-grid">
      <span className="ghost-num pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[clamp(16rem,50vw,42rem)] opacity-30 select-none" aria-hidden="true">404</span>
      <div className="relative max-w-4xl mx-auto px-4 py-36 text-center w-full">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-brand-cyan">[ 404 ] — this path segfaulted</p>
        <h1 className="mt-5 display text-brand-white leading-[0.78] text-[clamp(6rem,22vw,14rem)] select-none" aria-label="404">404</h1>
        <p className="mt-4 font-mono text-xs tracking-[0.24em] uppercase text-brand-faint">Route not found</p>
        <p className="mt-6 max-w-md mx-auto text-brand-muted text-sm leading-relaxed">
          The page you're looking for doesn't exist — it may have moved, or the link was mistyped.
          Let's get you back to solid ground.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/" className="pill-btn pill-btn--solid">
            <Compass className="w-4 h-4" /> Back home
          </Link>
          <Link to="/events" className="pill-btn">
            Explore events <ArrowRight className="w-4 h-4 text-brand-cyan" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
