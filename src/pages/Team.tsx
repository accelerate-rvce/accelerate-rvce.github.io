import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import { useMembers } from '../lib/data';
import { absoluteAsset } from '../lib/api';
import { GithubIcon, LinkedinIcon, InstagramIcon } from '../components/BrandIcons';
import type { TeamMember } from '../data/team';

const DIVISION_ORDER = ['Faculty Advisors', 'Core Team'];

function initials(name: string) {
  return name.replace(/^Dr\.\s*/, '').split(/\s+/).map(p => p[0]).join('').substring(0, 2).toUpperCase();
}

function MemberCard({ member, index }: { member: TeamMember; index: number }) {
  return (
    <Reveal delay={Math.min(index * 0.04, 0.24)}>
      <article className="group h-full panel panel-lift p-6 flex flex-col">
        <div className="flex items-start justify-between">
          {member.photo ? (
            <img src={absoluteAsset(member.photo)} alt={member.name} className="w-14 h-14 rounded-full object-cover border border-brand-border-strong" loading="lazy" />
          ) : (
            <span className="flex w-14 h-14 items-center justify-center rounded-full border border-brand-border-strong bg-brand-black font-display font-bold text-brand-cyan" aria-hidden="true">
              {initials(member.name)}
            </span>
          )}
          <span className="font-mono text-[10px] text-brand-faint">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="mt-5 font-display font-bold uppercase text-lg leading-none tracking-[-0.01em] text-brand-white group-hover:text-brand-cyan transition-colors">{member.name}</h3>
        <p className="mt-2 font-mono text-[9px] tracking-[0.16em] uppercase text-brand-muted leading-relaxed">{member.role}</p>
        {member.bio && <p className="mt-3 text-sm text-brand-muted leading-relaxed flex-grow">{member.bio}</p>}
        <div className="pt-4 border-t border-brand-border flex items-center gap-4 mt-auto">
          {member.github && (
            <a href={member.github} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on GitHub`} className="text-brand-muted hover:text-brand-cyan transition-colors">
              <GithubIcon className="w-4 h-4" />
            </a>
          )}
          {member.linkedin && (
            <a href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn`} className="text-brand-muted hover:text-brand-cyan transition-colors">
              <LinkedinIcon className="w-4 h-4" />
            </a>
          )}
          {member.instagram && (
            <a href={member.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on Instagram`} className="text-brand-muted hover:text-brand-cyan transition-colors">
              <InstagramIcon className="w-4 h-4" />
            </a>
          )}
          {!member.github && !member.linkedin && !member.instagram && (
            <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-brand-faint">Accelerate</span>
          )}
        </div>
      </article>
    </Reveal>
  );
}

export const Team: React.FC = () => {
  useEffect(() => { document.title = 'Team — Accelerate RVCE'; }, []);
  const { data: memberList, loading } = useMembers();

  const groups = useMemo(() => {
    const map = new Map<string, TeamMember[]>();
    memberList.forEach(m => {
      const arr = map.get(m.division) ?? [];
      arr.push(m);
      map.set(m.division, arr);
    });
    return Array.from(map.entries()).sort(([a], [b]) => {
      const ia = DIVISION_ORDER.indexOf(a), ib = DIVISION_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [memberList]);

  const faculty = memberList.filter(m => m.division === 'Faculty Advisors');
  const core = memberList.filter(m => m.division !== 'Faculty Advisors');

  return (
    <div className="bg-brand-black min-h-screen">
      <PageHeader
        index="04"
        eyebrow="Our Team"
        title={<>Led by students,<br /><span className="text-brand-cyan">guided by faculty</span></>}
        description="Accelerate is run by student domain teams — development, AI/ML, competitive programming, cybersecurity, design, media and events — mentored by faculty advisors from the CSE department."
      >
        <div className="mt-8 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="pill-chip !text-brand-offwhite"><span className="text-brand-cyan font-bold">{faculty.length}</span> faculty advisors</span>
          <span className="pill-chip !text-brand-offwhite"><span className="text-brand-cyan font-bold">{core.length}</span> core team members</span>
          <span className="pill-chip !text-brand-offwhite"><span className="text-brand-cyan font-bold">{groups.length}</span> divisions</span>
        </div>
      </PageHeader>

      <section className="py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Loading team">
              {[0, 1, 2, 3].map(i => <div key={i} className="h-48 bg-brand-surface animate-pulse" />)}
            </div>
          ) : memberList.length === 0 ? (
            <div className="border border-dashed border-brand-border-strong py-20 text-center">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-brand-muted">Team roster coming soon.</p>
            </div>
          ) : (
            <div className="space-y-20">
              {groups.map(([division, members], gi) => (
                <div key={division}>
                  <Reveal>
                    <div className="flex items-end gap-4 mb-8 border-b border-brand-border pb-4">
                      <span className="font-mono text-xs text-brand-cyan pb-1">0{gi + 1}</span>
                      <TiltHeading
                        as="h2"
                        className="display text-brand-white text-[clamp(2rem,4vw,3.5rem)]"
                        lines={[division]}
                      />
                      <span className="ml-auto font-mono text-[10px] tracking-[0.14em] uppercase text-brand-faint pb-1">{members.length} {members.length === 1 ? 'person' : 'people'}</span>
                    </div>
                  </Reveal>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {members.map((m, i) => <MemberCard key={`${m.name}-${m.role}`} member={m} index={i} />)}
                  </div>
                </div>
              ))}
            </div>
          )}

          <Reveal>
            <div className="mt-20 panel p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <h2 className="display text-brand-white text-2xl sm:text-3xl">Want your name here next semester?</h2>
                <p className="mt-2 text-sm text-brand-muted">Recruitment opens across all domain teams through the year.</p>
              </div>
              <Link to="/recruitment" className="pill-btn pill-btn--solid shrink-0">
                See recruitment <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Team;
