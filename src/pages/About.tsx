import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Hammer, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import { useMembers } from '../lib/data';
import { GithubIcon } from '../components/BrandIcons';

export const About: React.FC = () => {
  useEffect(() => { document.title = 'About — Accelerate RVCE'; }, []);
  const { data: memberList } = useMembers();

  const domainHeads = memberList.filter(m =>
    /Head/.test(m.role) && m.division === 'Core Team'
  );

  const pillars = [
    {
      icon: Compass, title: 'Why we exist',
      desc: 'Classrooms teach theory; Accelerate exists for everything after — the tooling, teamwork and taste that turn CS students into engineers who can ship.'
    },
    {
      icon: Hammer, title: 'What we do',
      desc: 'We run workshops and bootcamps, host hackathons and ideathons, and build open-source projects together — publishing what we make for the next cohort to build on.'
    },
    {
      icon: Users, title: 'How you benefit',
      desc: 'Join a domain team, get code reviewed by peers, mentor juniors, and graduate with a portfolio of real projects and a network across branches and batches.'
    }
  ];

  const timeline = [
    { year: '2023', title: 'Founded at RVCE', desc: 'Accelerate is established as the computer science club of RV College of Engineering, Bengaluru.' },
    { year: '2024', title: 'First competitions & sprints', desc: 'Algorithmic contests and coding sprints bring competitive programming into the club calendar.' },
    { year: '2025', title: 'Workshops go deeper', desc: 'Hands-on sessions on cloud-native deployments, web3 security and open-source contribution workflows.' },
    { year: '2026', title: 'HACK4SDG Ideathon', desc: 'Student teams pitch SDG-mapped prototypes to a live judging panel — documented in our event gallery.' }
  ];

  return (
    <div className="bg-brand-black min-h-screen">
      <PageHeader
        index="01"
        eyebrow="About Accelerate"
        title={<>Built by students.<br /><span className="text-brand-cyan">Run like a lab.</span></>}
        description="Accelerate is the Computer Science Club of RV College of Engineering. Since 2023 we have been a home for RVCE students who would rather build the thing than just study it."
      />

      <section className="py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-brand-border border border-brand-border">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.08} className="bg-brand-surface">
                <div className="p-8 h-full group hover:bg-brand-card transition-colors">
                  <div className="flex items-start justify-between">
                    <p.icon className="w-6 h-6 text-brand-cyan" />
                    <span className="ghost-num text-4xl" aria-hidden="true">0{i + 1}</span>
                  </div>
                  <h2 className="mt-8 display text-brand-white text-[clamp(1.7rem,2.8vw,2.4rem)] group-hover:text-brand-cyan transition-colors">{p.title}</h2>
                  <p className="mt-3 text-sm text-brand-muted leading-relaxed">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-16 lg:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="section-label mb-5"><span className="text-brand-faint">[ 01 ]</span> Ethos</p>
                <TiltHeading
                  as="h2"
                  className="display text-brand-white text-[clamp(2.2rem,4.4vw,4rem)]"
                  lines={[
                    <>Not another certificate club.</>,
                    <><span className="text-brand-purple">A working one.</span></>
                  ]}
                />
              </div>
              <div className="lg:col-span-7 space-y-4 text-brand-muted leading-relaxed text-base">
                <p>
                  Most student chapters optimise for attendance. Accelerate optimises for output: working
                  software, documented experiments and events students actually remember. Our teams are
                  self-governing — domain heads plan curriculum, projects and reviews — with faculty
                  advisors from the CSE department keeping us honest.
                </p>
                <p>
                  Everything happens in the open. Code lives on our GitHub organisation, resources are
                  curated for juniors to pick up cold, and event galleries document what really happened
                  on the floor — not what the poster promised.
                </p>
                <p>
                  If you are curious about building, competing, researching or designing technology,
                  there is a team here with your name on it.
                </p>
              </div>
            </div>
          </Reveal>

          {domainHeads.length > 0 && (
            <div className="mt-20">
              <Reveal>
                <p className="section-label"><span className="text-brand-faint">[ 02 ]</span> Domain Teams</p>
                <TiltHeading
                  as="h2"
                  className="mt-5 display text-brand-white text-[clamp(2.2rem,4.4vw,4rem)]"
                  lines={[<>Where the work happens</>]}
                />
              </Reveal>
              <div className="mt-8 border-t border-brand-border">
                {domainHeads.map((m, i) => (
                  <Reveal key={`${m.name}-${m.role}`} delay={i * 0.04}>
                    <div className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-5 border-b border-brand-border hover:bg-brand-surface/50 transition-colors px-2 -mx-2">
                      <div className="flex items-baseline gap-5">
                        <span className="font-mono text-xs text-brand-cyan">0{i + 1}</span>
                        <h3 className="font-display font-bold uppercase text-lg sm:text-xl text-brand-white tracking-[-0.01em] group-hover:text-brand-cyan transition-colors">{m.role.replace(/\s*Head$/, '')}</h3>
                      </div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-brand-muted sm:text-right">
                        Led by <span className="text-brand-offwhite">{m.name}</span>
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="section-label"><span className="text-brand-faint">[ 03 ]</span> Timeline</p>
                <TiltHeading
                  as="h2"
                  className="mt-5 display text-brand-white text-[clamp(2.2rem,4.2vw,3.75rem)]"
                  lines={[<>Est. 2023,</>, <>still accelerating</>]}
                />
                <div className="mt-8 flex flex-col items-start gap-3">
                  <Link to="/recruitment" className="pill-btn pill-btn--sm">
                    Join the club <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/contribute" className="arrow-link mt-2">
                    Contribute on GitHub <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a href="https://github.com/accelerate-rvce" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.1em] uppercase text-brand-muted hover:text-brand-cyan transition-colors">
                    <GithubIcon className="w-4 h-4 text-brand-cyan" /> github.com/accelerate-rvce
                  </a>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-8">
              <div className="border-t border-brand-border">
                {timeline.map((t, i) => (
                  <Reveal key={t.year} delay={i * 0.05}>
                    <div className="group grid grid-cols-[auto_1fr] gap-5 sm:gap-8 items-start py-6 border-b border-brand-border hover:bg-brand-surface/50 transition-colors px-2 -mx-2">
                      <span className="font-display font-bold text-brand-cyan text-2xl leading-none tracking-[-0.02em] w-14 sm:w-20">{t.year}</span>
                      <div>
                        <h3 className="font-display font-bold uppercase text-lg sm:text-xl text-brand-white group-hover:text-brand-cyan transition-colors">{t.title}</h3>
                        <p className="mt-1.5 text-sm text-brand-muted leading-relaxed max-w-xl">{t.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
