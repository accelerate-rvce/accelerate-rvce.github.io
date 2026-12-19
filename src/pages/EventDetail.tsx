import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, CalendarDays, MapPin, X, ChevronLeft, ChevronRight, Camera, ExternalLink
} from 'lucide-react';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import ParallaxMedia from '../components/ParallaxMedia';
import { useEvents } from '../lib/data';
import { hack4sdgInfo, hack4sdgPhotos } from '../data/hack4sdg';
import { absoluteAsset } from '../lib/api';
import { StatusPill } from './Events';

export const EventDetail: React.FC = () => {
  const { slug } = useParams();
  const { data: eventList, loading } = useEvents();
  const event = useMemo(() => eventList.find(e => e.slug === slug), [eventList, slug]);
  const isHack4sdg = slug === 'hack4sdg';
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    document.title = event ? `${event.title} — Accelerate RVCE` : 'Event — Accelerate RVCE';
  }, [event]);

  const close = useCallback(() => setLightboxIdx(null), []);
  const step = useCallback(
    (dir: 1 | -1) => {
      setLightboxIdx(idx => (idx === null ? idx : (idx + dir + hack4sdgPhotos.length) % hack4sdgPhotos.length));
    },
    []
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, close, step]);

  if (loading) {
    return (
      <div className="pt-28 sm:pt-32 pb-24 bg-brand-black min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4" aria-label="Loading event">
          <div className="h-4 w-40 bg-brand-surface rounded animate-pulse" />
          <div className="h-14 w-2/3 bg-brand-surface rounded animate-pulse" />
          <div className="h-72 bg-brand-surface rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-36 pb-28 bg-brand-black min-h-screen blueprint-grid">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-brand-cyan">404 // Event not found</p>
          <h1 className="mt-5 display text-brand-white text-4xl sm:text-5xl">This event doesn't exist (yet).</h1>
          <p className="mt-4 text-brand-muted">The page you asked for may have been renamed or removed by an admin.</p>
          <Link to="/events" className="pill-btn pill-btn--solid mt-8">
            <ArrowLeft className="w-4 h-4" /> Browse all events
          </Link>
        </div>
      </div>
    );
  }

  const others = eventList.filter(e => e.slug !== event.slug).slice(0, 3);

  return (
    <div className="pt-28 sm:pt-32 pb-24 bg-brand-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <Link to="/events" className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-widest uppercase text-brand-muted hover:text-brand-cyan transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> All events
          </Link>
          <StatusPill event={event} />
        </div>

        <div className="max-w-4xl">
          <Reveal>
            <p className="section-label">{event.type} · {event.year}</p>
            <TiltHeading
              as="h1"
              className="mt-4 display text-brand-white text-[clamp(2.6rem,6.5vw,5.5rem)]"
              lines={[event.title]}
            />
            {isHack4sdg && (
              <p className="mt-4 font-display uppercase text-xl text-brand-cyan tracking-[-0.01em]">{hack4sdgInfo.tagline}</p>
            )}
            <div className="mt-7 flex flex-wrap gap-2.5 font-mono text-[10px] uppercase tracking-widest text-brand-muted">
              <span className="pill-chip !py-2 !px-3 !text-brand-muted">
                <CalendarDays className="w-3.5 h-3.5 text-brand-cyan" /> {event.date}
              </span>
              {event.venue && (
                <span className="pill-chip !py-2 !px-3 !text-brand-muted">
                  <MapPin className="w-3.5 h-3.5 text-brand-cyan" /> {event.venue}
                </span>
              )}
              {isHack4sdg && (
                <span className="pill-chip !py-2 !px-3 !text-brand-muted">
                  <Camera className="w-3.5 h-3.5 text-brand-cyan" /> {hack4sdgPhotos.length} photos
                </span>
              )}
              {event.status === 'upcoming' && event.registrationStatus === 'open' && (
                <span className="pill-chip !py-2 !px-3 !text-emerald-300 !border-emerald-400/30 !bg-emerald-400/10">Registration open</span>
              )}
            </div>
          </Reveal>
        </div>

        {/* Hero image */}
        <Reveal className="mt-10">
          <div className="panel overflow-hidden">
            {isHack4sdg ? (
              <button type="button" onClick={() => setLightboxIdx(0)} className="block w-full cursor-zoom-in" aria-label="Open gallery">
                <ParallaxMedia
                  src={hack4sdgPhotos[0].src}
                  alt={hack4sdgPhotos[0].caption}
                  className="w-full h-[clamp(280px,60vh,640px)]"
                />
              </button>
            ) : event.image ? (
              <ParallaxMedia
                src={absoluteAsset(event.image) ?? ''}
                alt={event.title}
                className="w-full h-[clamp(280px,60vh,640px)]"
              />
            ) : (
              <div className="blueprint-grid h-64 sm:h-80 flex items-center justify-center">
                <span className="font-display font-bold text-8xl sm:text-9xl text-outline-faint select-none" aria-hidden="true">{event.year}</span>
              </div>
            )}
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <Reveal>
              <TiltHeading as="h2" className="display text-brand-white text-3xl" lines={[<>About this event</>]} />
              <p className="mt-4 text-brand-muted leading-relaxed whitespace-pre-line">{event.longDescription || event.description}</p>
              {event.longDescription && event.longDescription !== event.description && (
                <p className="mt-4 text-brand-muted leading-relaxed">{event.description}</p>
              )}
            </Reveal>
          </div>
          <aside className="lg:col-span-4">
            <Reveal delay={0.1}>
              <div className="panel p-6 space-y-4 lg:sticky lg:top-28">
                <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-brand-cyan">Event facts</h3>
                <dl className="space-y-3.5 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-brand-faint">Date</dt><dd className="text-brand-offwhite text-right">{event.date}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-brand-faint">Format</dt><dd className="text-brand-offwhite">{event.type}</dd></div>
                  {event.venue && <div className="flex justify-between gap-4"><dt className="text-brand-faint">Venue</dt><dd className="text-brand-offwhite text-right">{event.venue}</dd></div>}
                  <div className="flex justify-between gap-4"><dt className="text-brand-faint">Status</dt><dd className="capitalize text-brand-offwhite">{event.status}</dd></div>
                </dl>
                {event.status === 'upcoming' && event.registrationStatus === 'open' && event.registrationUrl ? (
                  <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn--accent w-full">
                    Register now <ExternalLink className="w-4 h-4" />
                  </a>
                ) : event.status === 'upcoming' ? (
                  <p className="border border-brand-border bg-brand-black px-4 py-3 text-xs text-brand-muted leading-relaxed">
                    Registration details will appear here once announced. Follow the club for updates.
                  </p>
                ) : null}
                {event.link && event.link.startsWith('http') && (
                  <a href={event.link} target="_blank" rel="noopener noreferrer" className="pill-btn w-full">
                    External recap <ExternalLink className="w-4 h-4 text-brand-cyan" />
                  </a>
                )}
              </div>
            </Reveal>
          </aside>
        </div>

        {/* HACK4SDG gallery */}
        {isHack4sdg && (
          <section className="mt-20">
            <Reveal>
              <div className="flex items-center gap-4 mb-8">
                <h2 className="display text-brand-white text-3xl">Gallery</h2>
                <span className="h-px flex-grow bg-brand-border" />
                <span className="font-mono text-[10px] tracking-widest uppercase text-brand-faint">{hack4sdgPhotos.length} photos</span>
              </div>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {hack4sdgPhotos.map((photo, idx) => (
                <motion.button
                  key={photo.src}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: (idx % 3) * 0.05 }}
                  onClick={() => setLightboxIdx(idx)}
                  className="group text-left panel panel-lift overflow-hidden cursor-zoom-in"
                >
                  <div className="overflow-hidden">
                    <img src={photo.src} alt={photo.caption} loading="lazy" className="w-full h-56 object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                  </div>
                  <p className="px-4 py-3 font-mono text-[10px] text-brand-muted uppercase tracking-widest group-hover:text-brand-white transition-colors">
                    {String(idx + 1).padStart(2, '0')} // {photo.caption}
                  </p>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {others.length > 0 && (
          <section className="mt-20 border-t border-brand-border pt-12">
            <Reveal>
              <div className="flex items-center justify-between mb-7">
                <h2 className="display text-brand-white text-2xl">More events</h2>
                <Link to="/events" className="group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-brand-muted hover:text-brand-cyan transition-colors">
                  All events <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {others.map(e => (
                <Link key={e.slug} to={`/events/${e.slug}`} className="group panel panel-lift p-6">
                  <p className="font-mono text-[10px] text-brand-faint uppercase tracking-widest">{e.date} · {e.type}</p>
                  <h3 className="mt-2 font-display font-bold uppercase text-lg leading-none text-brand-white group-hover:text-brand-cyan transition-colors">{e.title}</h3>
                  <p className="mt-2 text-xs text-brand-muted leading-relaxed line-clamp-2">{e.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && isHack4sdg && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-brand-black/95 flex flex-col items-center justify-center p-4"
            onClick={close}
          >
            <div className="relative max-w-5xl w-full" onClick={e => e.stopPropagation()}>
              <img src={hack4sdgPhotos[lightboxIdx].src} alt={hack4sdgPhotos[lightboxIdx].caption} className="w-full max-h-[80vh] object-contain border border-brand-border" />
              <p className="mt-3 text-center font-mono text-[11px] text-brand-muted uppercase tracking-widest">
                {lightboxIdx + 1} / {hack4sdgPhotos.length} — {hack4sdgPhotos[lightboxIdx].caption}
              </p>
              <button type="button" onClick={close} aria-label="Close" className="absolute -top-3 -right-3 p-2 rounded-full bg-brand-surface border border-brand-border text-brand-white hover:border-brand-cyan transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-brand-surface/90 border border-brand-border text-brand-white hover:border-brand-cyan transition-colors cursor-pointer">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-brand-surface/90 border border-brand-border text-brand-white hover:border-brand-cyan transition-colors cursor-pointer">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EventDetail;
