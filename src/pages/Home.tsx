import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Code2, BookOpen, Trophy, Users,
  CalendarDays, MapPin, ExternalLink
} from 'lucide-react';
import { GithubIcon } from '../components/BrandIcons';
import Hero from '../components/Hero';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import ParallaxMedia from '../components/ParallaxMedia';
import MosaicField from '../components/MosaicField';
import Butterfly from '../components/Butterfly';
import { useEvents, useMembers, useProjects, useRecruitmentOpen } from '../lib/data';
import { hack4sdgPhotos } from '../data/hack4sdg';
import { absoluteAsset } from '../lib/api';
import logo from '../assets/logo.jpg';

const disciplines = [
  {
    id: '01', title: 'Build', icon: Code2, accent: 'text-brand-cyan',
    desc: 'Turn ideas into working software, prototypes and production experiments — from web platforms to systems tools.',
    meta: 'Software Development'
  },
  {
    id: '02', title: 'Learn', icon: BookOpen, accent: 'text-brand-blue',
    desc: 'Workshops, bootcamps and study circles that turn curiosity into practical, job-ready skills.',
    meta: 'Workshops & Bootcamps'
  },
  {
    id: '03', title: 'Compete', icon: Trophy, accent: 'text-brand-purple',
    desc: 'Hackathons, ideathons and competitive programming arenas where teams ship under pressure.',
    meta: 'Hackathons & CP'
  },
  {
    id: '04', title: 'Connect', icon: Users, accent: 'text-brand-pink',
    desc: 'A peer network across development, AI/ML, cybersecurity, design and research — people who build together.',
    meta: 'Community'
  }
];

const principles = [
  {
    title: 'Student-led, faculty-guided',
    desc: 'Self-governing teams drive projects, curriculum and events — mentored by faculty advisors from the CSE department.'
  },
  {
    title: 'Shipping-first',
    desc: 'We measure output in running applications, merged pull requests and demos — not certificates.'
  },
  {
    title: 'Open by default',
    desc: 'Our code, events and resources live in the open. Any RVCE student can inspect, contribute and build on them.'
  }
];

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <p className="section-label">
      <span className="text-brand-faint">[ {index} ]</span> {label}
    </p>
  );
}

export const Home: React.FC = () => {
  const { data: eventList } = useEvents();
  const { data: projectList } = useProjects();
  const { data: memberList } = useMembers();
  const { data: recruitmentOpen } = useRecruitmentOpen();

  const featuredProjects = projectList.filter(p => p.featured);
  const heroProject = featuredProjects[0];
  const restProjects = featuredProjects.slice(1);
  const upcoming = eventList.filter(e => e.status === 'upcoming');
  const featuredEvent = upcoming[0] ?? eventList.find(e => e.featured) ?? eventList[0];
  const isHack4sdg = featuredEvent?.slug === 'hack4sdg';
  const leadership = memberList.filter(m =>
    m.division === 'Faculty Advisors' ||
    ['President', 'Vice President', 'Secretary'].includes(m.role)
  ).slice(0, 6);

  const initials = (name: string) =>
    name.replace(/^Dr\.\s*/, '').split(/\s+/).map(p => p[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div className="relative bg-brand-black">
      <Butterfly />
      <Hero />
      <span id="next" aria-hidden="true" />

      {/* 01 About — editorial */}
      <section className="py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionLabel index="01" label="The Club" />
              <TiltHeading
                as="h2"
                className="mt-5 display text-brand-white text-[clamp(2.5rem,5.8vw,5.25rem)]"
                lines={[
                  <>A community of <span className="text-brand-cyan">builders</span>,</>,
                  <>not coordinators.</>
                ]}
              />
              <p className="mt-7 text-brand-muted text-base leading-relaxed max-w-2xl">
                Accelerate is the computer science club of RV College of Engineering — established in 2023.
                We bring together students interested in programming, software development, emerging
                technologies and research, and give them a place to experiment before the stakes are real:
                build prototypes, run workshops, compete, and ship tools other students actually use.
              </p>
              <p className="mt-4 text-brand-muted text-base leading-relaxed max-w-2xl">
                Membership means more than attending sessions. Members join domain teams, review each
                other's code, mentor juniors, and learn how small engineering teams actually work.
              </p>
            </Reveal>

            <div className="mt-12 border-t border-brand-border">
              {principles.map((p, i) => (
                <Reveal key={p.title} delay={i * 0.08}>
                  <div className="flex gap-5 sm:gap-8 py-6 border-b border-brand-border group hover:bg-brand-surface/50 transition-colors px-2 -mx-2">
                    <span className="ghost-num text-3xl sm:text-5xl shrink-0 w-12 sm:w-16 group-hover:text-brand-cyan transition-all" style={{ WebkitTextStrokeColor: 'rgba(34,182,244,0.45)' }} aria-hidden="true">
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="font-display font-bold uppercase text-lg sm:text-xl text-brand-white tracking-[-0.01em] group-hover:text-brand-cyan transition-colors">{p.title}</h3>
                      <p className="mt-2 text-sm text-brand-muted leading-relaxed max-w-xl">{p.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1}>
              <Link to="/about" className="pill-btn mt-8">
                More about Accelerate <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>
          </div>

          {/* Logo spec panel */}
          <div className="lg:col-span-5">
            <Reveal delay={0.15}>
              <div className="panel">
                <div className="flex items-center justify-between px-5 py-3 border-b border-brand-border font-mono text-[9px] tracking-[0.22em] uppercase text-brand-faint">
                  <span>[ MARK / 001 ]</span><span>EST. 2023</span>
                </div>
                <div className="blueprint-grid relative flex items-center justify-center py-14 border-b border-brand-border">
                  <img src={logo} alt="Accelerate RVCE crest" className="w-40 h-40 sm:w-52 sm:h-52 object-cover border border-brand-border-strong shadow-[0_0_80px_rgba(34,182,244,0.15)]" loading="lazy" />
                  <span className="absolute top-3 left-3 font-mono text-brand-cyan text-sm" aria-hidden="true">+</span>
                  <span className="absolute top-3 right-3 font-mono text-brand-purple text-sm" aria-hidden="true">+</span>
                  <span className="absolute bottom-3 left-3 font-mono text-brand-purple text-sm" aria-hidden="true">+</span>
                  <span className="absolute bottom-3 right-3 font-mono text-brand-cyan text-sm" aria-hidden="true">+</span>
                  <span className="ghost-num absolute bottom-2 left-1/2 -translate-x-1/2 text-[6rem] opacity-40" aria-hidden="true">RVCE</span>
                </div>
                <div className="caption-bar caption-bar--ink">
                  <span>Accelerate RVCE</span>
                  <span className="opacity-60">Innovate · Connect · Inspire</span>
                </div>
                <dl className="grid grid-cols-3 divide-x divide-brand-border text-center">
                  {[
                    ['Home', 'RVCE Bengaluru'],
                    ['Founded', '2023'],
                    ['Motto', 'Innovate · Connect · Inspire']
                  ].map(([k, v]) => (
                    <div key={k} className="px-2 py-5">
                      <dt className="font-mono text-[8px] tracking-[0.22em] uppercase text-brand-faint">{k}</dt>
                      <dd className="mt-2 text-[11px] font-medium text-brand-offwhite leading-snug">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="mt-4 font-mono text-[10px] tracking-[0.14em] uppercase text-brand-faint flex items-center gap-2">
                <MapPin className="w-3 h-3 text-brand-cyan" /> RV College of Engineering, Mysore Road, Bengaluru 560059
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 What we do */}
      <section className="py-20 lg:py-24 border-t border-brand-border bg-brand-abyss">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <SectionLabel index="02" label="What We Do" />
                <TiltHeading
                  as="h2"
                  className="mt-5 display text-brand-white text-[clamp(2.4rem,5.4vw,4.75rem)]"
                  lines={[<>Four modes of <span className="text-brand-purple">practice</span></>]}
                />
              </div>
              <p className="max-w-sm text-sm text-brand-muted leading-relaxed">
                Everything the club runs maps to one of four disciplines — each led by a domain team of students.
              </p>
            </div>
          </Reveal>

          <div className="border-t border-brand-border">
            {disciplines.map((d, i) => (
              <Reveal key={d.title} delay={i * 0.06}>
                <div className="group grid grid-cols-12 items-start gap-4 py-7 border-b border-brand-border hover:bg-brand-surface/60 transition-colors px-2 sm:px-4 -mx-2 sm:-mx-4">
                  <span className="col-span-3 sm:col-span-2 ghost-num text-4xl sm:text-6xl group-hover:text-brand-cyan transition-all" style={{ WebkitTextStrokeColor: 'rgba(236,236,242,0.35)' }} aria-hidden="true">
                    {d.id}
                  </span>
                  <div className="col-span-9 sm:col-span-6">
                    <h3 className="flex items-center gap-3 font-display font-bold text-2xl sm:text-3xl text-brand-white uppercase tracking-[-0.02em] leading-none">
                      <d.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${d.accent}`} />
                      {d.title}
                    </h3>
                    <p className="mt-3 text-sm text-brand-muted leading-relaxed max-w-xl">{d.desc}</p>
                  </div>
                  <span className="col-span-9 col-start-4 sm:col-span-3 sm:col-start-auto sm:justify-self-end pill-chip">
                    {d.meta}
                  </span>
                  <ArrowUpRight className="hidden sm:block col-span-1 justify-self-end w-6 h-6 text-brand-faint group-hover:text-brand-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 03 Featured projects */}
      <section className="py-20 lg:py-28 border-t border-brand-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <SectionLabel index="03" label="Featured Work" />
                <TiltHeading
                  as="h2"
                  className="mt-5 display text-brand-white text-[clamp(2.4rem,5.4vw,4.75rem)]"
                  lines={[<>Built by <span className="text-brand-cyan">Accelerate</span></>]}
                />
              </div>
              <Link to="/projects" className="pill-btn pill-btn--sm shrink-0 self-start md:self-auto">
                All projects <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          {heroProject && (
            <Reveal>
              <Link to={`/projects/${heroProject.slug}`} className="group panel panel-lift grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
                <div className="relative blueprint-grid min-h-[280px] lg:min-h-[400px] overflow-hidden border-b lg:border-b-0 lg:border-r border-brand-border">
                  {heroProject.image ? (
                    <ParallaxMedia
                      src={absoluteAsset(heroProject.image) ?? ''}
                      alt={heroProject.title}
                      className="absolute inset-0 w-full h-full"
                    />
                  ) : (
                    <>
                      <span className="ghost-num absolute -bottom-6 left-4 text-[11rem] leading-none select-none" aria-hidden="true">01</span>
                      <svg className="absolute right-10 top-10 w-24 h-24 text-brand-cyan/40" viewBox="0 0 200 200" fill="none" aria-hidden="true">
                        <polygon points="100,14 174,57 174,143 100,186 26,143 26,57" stroke="currentColor" strokeWidth="3" />
                        <line x1="100" y1="14" x2="82" y2="104" stroke="currentColor" strokeWidth="3" />
                        <line x1="82" y1="104" x2="132" y2="96" stroke="currentColor" strokeWidth="3" />
                        <circle cx="100" cy="14" r="6" fill="currentColor" />
                      </svg>
                    </>
                  )}
                  <div className="absolute left-0 right-0 bottom-0 caption-bar">
                    <span>Featured build</span>
                    <span className="opacity-70">01</span>
                  </div>
                </div>
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  <p className="eyebrow text-brand-cyan">Featured project</p>
                  <h3 className="mt-4 display text-brand-white text-[clamp(2rem,4.2vw,3.5rem)] group-hover:text-brand-cyan transition-colors">{heroProject.title}</h3>
                  <p className="mt-4 text-sm sm:text-base text-brand-muted leading-relaxed">{heroProject.description}</p>
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {heroProject.tags.map(t => (
                      <span key={t} className="pill-chip">{t}</span>
                    ))}
                  </div>
                  <span className="mt-8 inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] uppercase text-brand-white group-hover:text-brand-cyan transition-colors">
                    View case study <ArrowRight className="w-4 h-4 text-brand-cyan transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {restProjects.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08}>
                <Link to={`/projects/${p.slug}`} className="group panel panel-lift block h-full p-7">
                  <div className="flex items-start justify-between gap-4">
                    <span className="ghost-num text-3xl" aria-hidden="true">/0{i + 2}</span>
                    <ArrowUpRight className="w-5 h-5 text-brand-faint group-hover:text-brand-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                  <h3 className="mt-5 display text-brand-white text-[clamp(1.6rem,2.6vw,2.25rem)] group-hover:text-brand-cyan transition-colors">{p.title}</h3>
                  <p className="mt-3 text-sm text-brand-muted leading-relaxed line-clamp-3">{p.description}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 4).map(t => (
                      <span key={t} className="pill-chip">{t}</span>
                    ))}
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 Events */}
      <section className="py-20 lg:py-28 border-t border-brand-border bg-brand-abyss">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <SectionLabel index="04" label="Events" />
                <TiltHeading
                  as="h2"
                  className="mt-5 display text-brand-white text-[clamp(2.4rem,5.4vw,4.75rem)]"
                  lines={[<>Learn by <span className="text-brand-pink">doing</span></>]}
                />
              </div>
              <Link to="/events" className="pill-btn pill-btn--sm shrink-0 self-start md:self-auto">
                All events <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          {featuredEvent && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <Reveal className="lg:col-span-7">
                <Link to={`/events/${featuredEvent.slug}`} className="group block panel overflow-hidden">
                  <div className="relative overflow-hidden">
                    {isHack4sdg ? (
                      <ParallaxMedia
                        src={hack4sdgPhotos[0].src}
                        alt={hack4sdgPhotos[0].caption}
                        className="w-full h-[320px] sm:h-[420px]"
                      />
                    ) : featuredEvent.image ? (
                      <ParallaxMedia
                        src={absoluteAsset(featuredEvent.image) ?? ''}
                        alt={featuredEvent.title}
                        className="w-full h-[320px] sm:h-[420px]"
                      />
                    ) : (
                      <div className="blueprint-grid w-full h-[320px] sm:h-[420px] bg-brand-surface flex items-center justify-center">
                        <span className="ghost-num text-[7rem] sm:text-[10rem]" aria-hidden="true">{featuredEvent.year}</span>
                      </div>
                    )}
                    <span className="absolute top-4 left-4 pill-chip !bg-brand-black/80 !text-brand-offwhite">
                      {featuredEvent.status === 'upcoming' ? 'Upcoming' : 'Past event'} · {featuredEvent.type}
                    </span>
                  </div>
                  <div className="caption-bar">
                    <span>{featuredEvent.date}</span>
                    <span className="opacity-70">{featuredEvent.year}</span>
                  </div>
                </Link>
              </Reveal>

              <div className="lg:col-span-5 flex flex-col">
                <Reveal delay={0.1}>
                  <p className="eyebrow text-brand-cyan flex items-center gap-2">
                    <CalendarDays className="w-3.5 h-3.5" /> {featuredEvent.date}
                  </p>
                  <Link to={`/events/${featuredEvent.slug}`} className="group mt-3 block">
                    <h3 className="display text-brand-white text-[clamp(2rem,3.6vw,3.25rem)] group-hover:text-brand-cyan transition-colors">{featuredEvent.title}</h3>
                  </Link>
                  <p className="mt-4 text-sm text-brand-muted leading-relaxed line-clamp-4">{featuredEvent.description}</p>
                  {featuredEvent.venue && (
                    <p className="mt-4 font-mono text-[11px] text-brand-faint uppercase tracking-[0.14em] flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-brand-cyan" /> {featuredEvent.venue}
                    </p>
                  )}
                </Reveal>
                <div className="mt-8 border-t border-brand-border">
                  {eventList.filter(e => e.slug !== featuredEvent.slug).slice(0, 3).map(e => (
                    <Link key={e.slug} to={`/events/${e.slug}`} className="group flex items-center justify-between gap-4 py-4 border-b border-brand-border">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] text-brand-faint uppercase tracking-[0.14em]">{e.date} · {e.type}</p>
                        <h4 className="mt-1.5 font-display font-bold text-lg uppercase tracking-[-0.01em] text-brand-white truncate group-hover:text-brand-cyan transition-colors">{e.title}</h4>
                      </div>
                      <span className="pill-chip shrink-0 !text-brand-faint">
                        {e.status}
                      </span>
                    </Link>
                  ))}
                </div>
                <Reveal delay={0.15}>
                  {featuredEvent.registrationStatus === 'open' && featuredEvent.registrationUrl ? (
                    <a href={featuredEvent.registrationUrl} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn--accent mt-7 self-start">
                      Register now <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <Link to={`/events/${featuredEvent.slug}`} className="pill-btn mt-7 self-start">
                      {isHack4sdg ? 'View the HACK4SDG gallery' : 'Event details'} <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </Reveal>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 05 Team preview */}
      <section className="py-20 lg:py-28 border-t border-brand-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <SectionLabel index="05" label="Leadership" />
                <TiltHeading
                  as="h2"
                  className="mt-5 display text-brand-white text-[clamp(2.4rem,5.4vw,4.75rem)]"
                  lines={[
                    <>The people are</>,
                    <><span className="text-brand-cyan">the network</span></>
                  ]}
                />
              </div>
              <Link to="/team" className="pill-btn pill-btn--sm shrink-0 self-start md:self-auto">
                Meet the full team <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-border border border-brand-border">
            {leadership.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.05} className="bg-brand-surface">
                <div className="group flex items-center gap-4 p-6 h-full hover:bg-brand-card transition-colors">
                  {m.photo ? (
                    <img src={absoluteAsset(m.photo)} alt={m.name} className="w-12 h-12 rounded-full object-cover border border-brand-border-strong" loading="lazy" />
                  ) : (
                    <span className="flex w-12 h-12 shrink-0 items-center justify-center rounded-full border border-brand-border-strong bg-brand-black font-mono text-xs font-bold text-brand-cyan" aria-hidden="true">
                      {initials(m.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-display font-bold uppercase text-lg leading-none tracking-[-0.01em] text-brand-white truncate group-hover:text-brand-cyan transition-colors">{m.name}</h3>
                    <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-brand-faint mt-2 leading-relaxed">{m.role}</p>
                    <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-brand-cyan/80">{m.division}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 06 Recruitment CTA */}
      <section className="relative border-t border-brand-border overflow-hidden">
        <div className="absolute inset-0 blueprint-grid [mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,black,transparent)]" aria-hidden="true" />
        <MosaicField variant="violet" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-40" />
        <span className="ghost-num pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[clamp(10rem,30vw,24rem)] opacity-30 select-none" aria-hidden="true">BUILD</span>
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 text-center">
          <Reveal>
            <p className="eyebrow text-brand-cyan">
              <span className="text-brand-faint">[ 06 ]</span> Recruitment
            </p>
            <TiltHeading
              as="h2"
              align="center"
              className="mt-6 display text-brand-white text-[clamp(2.6rem,7vw,6rem)]"
              lines={[
                <>Got an idea?</>,
                <><span className="text-brand-cyan">Build it with us.</span></>
              ]}
            />
            <p className="mt-6 max-w-lg mx-auto text-sm sm:text-base text-brand-muted leading-relaxed">
              You don't need to be an expert — just curious enough to start. Join a domain team,
              learn by shipping, and mentor the next cohort.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/recruitment"
                className={`pill-btn ${recruitmentOpen ? 'pill-btn--solid' : ''}`}
              >
                {recruitmentOpen ? 'Apply now' : 'View recruitment'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="https://github.com/accelerate-rvce" target="_blank" rel="noopener noreferrer" className="pill-btn">
                <GithubIcon className="w-4 h-4 text-brand-cyan" /> Explore on GitHub
              </a>
            </div>
            <p className="mt-6 font-mono text-[10px] tracking-[0.18em] uppercase text-brand-faint">
              {recruitmentOpen ? (
                <span className="text-emerald-300">● Applications are currently open</span>
              ) : (
                'Applications are currently closed — join the waitlist via the contact page'
              )}
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Home;
