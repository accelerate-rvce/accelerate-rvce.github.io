import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, ExternalLink, MapPin } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import ParallaxMedia from '../components/ParallaxMedia';
import { useEvents } from '../lib/data';
import { hack4sdgPhotos } from '../data/hack4sdg';
import { absoluteAsset } from '../lib/api';
import type { ClubEvent } from '../data/events';

type Filter = 'all' | 'upcoming' | 'completed';

function EventArtwork({ event, large = false }: { event: ClubEvent; large?: boolean }) {
  if (event.slug === 'hack4sdg') {
    return large ? (
      <ParallaxMedia
        src={hack4sdgPhotos[0].src}
        alt={hack4sdgPhotos[0].caption}
        className="w-full h-64 sm:h-96"
      />
    ) : (
      <img
        src={hack4sdgPhotos[0].src}
        alt={hack4sdgPhotos[0].caption}
        className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 h-52"
        loading="lazy"
      />
    );
  }
  if (event.image) {
    const src = absoluteAsset(event.image) ?? '';
    return large ? (
      <ParallaxMedia src={src} alt={event.title} className="w-full h-64 sm:h-96" />
    ) : (
      <img
        src={src}
        alt={event.title}
        className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 h-52"
        loading="lazy"
      />
    );
  }
  return (
    <div className={`blueprint-grid w-full ${large ? 'h-64 sm:h-96' : 'h-52'} bg-brand-surface flex items-center justify-center overflow-hidden`}>
      <span className={`ghost-num select-none ${large ? 'text-8xl' : 'text-6xl'}`} aria-hidden="true">
        {event.year}
      </span>
    </div>
  );
}

export function StatusPill({ event }: { event: ClubEvent }) {
  if (event.status === 'upcoming') {
    return (
      <span className="pill-chip !text-brand-cyan !border-brand-cyan/40 !bg-brand-cyan/10">
        Upcoming
      </span>
    );
  }
  return (
    <span className="pill-chip !text-brand-faint">
      Completed
    </span>
  );
}

export const Events: React.FC = () => {
  useEffect(() => { document.title = 'Events — Accelerate RVCE'; }, []);
  const { data: eventList, loading } = useEvents();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? eventList : eventList.filter(e => e.status === filter)),
    [eventList, filter]
  );
  const feature = filtered.find(e => e.featured) ?? filtered[0];

  const tabs: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All events' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Past events' }
  ];

  return (
    <div className="bg-brand-black min-h-screen">
      <PageHeader
        index="02"
        eyebrow="Events"
        title={<>Hackathons, workshops<br /><span className="text-brand-pink">& everything hands-on</span></>}
        description="Ideathons with live judging, deep-dive bootcamps and open-source sprints. Every event below links to its own page with details and registration."
      />

      <section className="py-14 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2 mb-12" role="tablist" aria-label="Filter events">
              {tabs.map(t => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={filter === t.key}
                  onClick={() => setFilter(t.key)}
                  className={`pill-btn pill-btn--sm ${filter === t.key ? 'pill-btn--solid' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Reveal>

          {loading ? (
            <div className="space-y-4" aria-label="Loading events">
              {[0, 1, 2].map(i => <div key={i} className="h-24 bg-brand-surface animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-dashed border-brand-border-strong py-20 text-center">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-brand-muted">No {filter} events right now.</p>
              <p className="mt-2 text-sm text-brand-faint">New dates are announced here first — follow the club on LinkedIn or Instagram.</p>
            </div>
          ) : (
            <>
              {feature && (
                <Reveal>
                  <Link to={`/events/${feature.slug}`} className="group panel panel-lift grid grid-cols-1 lg:grid-cols-2 overflow-hidden mb-6">
                    <div className="overflow-hidden border-b lg:border-b-0 lg:border-r border-brand-border">
                      <EventArtwork event={feature} large />
                    </div>
                    <div className="p-8 lg:p-12 flex flex-col justify-center">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill event={feature} />
                        <span className="pill-chip">{feature.type}</span>
                        {feature.registrationStatus === 'open' && (
                          <span className="pill-chip !text-emerald-300 !border-emerald-400/30 !bg-emerald-400/10">Registration open</span>
                        )}
                      </div>
                      <TiltHeading
                        as="h2"
                        className="mt-5 display text-brand-white text-[clamp(2rem,4vw,3.5rem)] group-hover:text-brand-cyan transition-colors"
                        lines={[feature.title]}
                      />
                      <p className="mt-3 text-sm text-brand-muted leading-relaxed line-clamp-3">{feature.description}</p>
                      <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] text-brand-faint uppercase tracking-[0.12em]">
                        <span className="inline-flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5 text-brand-cyan" />{feature.date}</span>
                        {feature.venue && <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-brand-cyan" />{feature.venue}</span>}
                      </p>
                      <span className="mt-7 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase text-brand-cyan">
                        View event <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.filter(e => e.slug !== feature?.slug).map((e, i) => (
                  <Reveal key={e.slug} delay={(i % 3) * 0.06}>
                    <Link to={`/events/${e.slug}`} className="group panel panel-lift flex flex-col h-full overflow-hidden">
                      <div className="overflow-hidden relative border-b border-brand-border">
                        <EventArtwork event={e} />
                        <span className="absolute top-3 left-3"><StatusPill event={e} /></span>
                        {e.registrationStatus === 'open' && (
                          <span className="absolute top-3 right-3 pill-chip !text-emerald-300 !border-emerald-400/30 !bg-black/70">Registering</span>
                        )}
                      </div>
                      <div className="p-6 flex flex-col flex-grow">
                        <p className="font-mono text-[10px] text-brand-faint uppercase tracking-[0.14em]">{e.date} · {e.type}</p>
                        <h3 className="mt-3 display text-brand-white text-2xl leading-[0.9] group-hover:text-brand-cyan transition-colors">{e.title}</h3>
                        <p className="mt-3 text-sm text-brand-muted leading-relaxed line-clamp-3 flex-grow">{e.description}</p>
                        <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-brand-cyan">
                          Details <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </>
          )}

          <Reveal>
            <div className="mt-16 panel p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <h2 className="display text-brand-white text-2xl sm:text-3xl">Want to speak or host a session?</h2>
                <p className="mt-2 text-sm text-brand-muted">Workshops are member-led. Bring a topic, we will help you run it.</p>
              </div>
              <Link to="/contact" className="pill-btn shrink-0">
                Get in touch <ExternalLink className="w-4 h-4 text-brand-cyan" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Events;
