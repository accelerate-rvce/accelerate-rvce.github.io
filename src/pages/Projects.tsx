import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GithubIcon } from '../components/BrandIcons';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import ParallaxMedia from '../components/ParallaxMedia';
import { useProjects } from '../lib/data';
import { absoluteAsset } from '../lib/api';
import type { Project } from '../data/projects';

function ProjectArtwork({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return (
      <ParallaxMedia
        src={absoluteAsset(project.image) ?? ''}
        alt={project.title}
        className="absolute inset-0 w-full h-full"
      />
    );
  }
  return (
    <div className="absolute inset-0 blueprint-grid bg-brand-surface overflow-hidden">
      <span className="ghost-num absolute -bottom-4 right-3 text-8xl leading-none select-none" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <svg className="absolute left-6 top-6 w-14 h-14 text-brand-cyan/50" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <polygon points="100,14 174,57 174,143 100,186 26,143 26,57" stroke="currentColor" strokeWidth="4" />
        <line x1="100" y1="14" x2="82" y2="104" stroke="currentColor" strokeWidth="4" />
        <line x1="82" y1="104" x2="132" y2="96" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="14" r="7" fill="currentColor" />
        <circle cx="82" cy="104" r="6" fill="currentColor" />
      </svg>
    </div>
  );
}

export const Projects: React.FC = () => {
  useEffect(() => { document.title = 'Projects — Accelerate RVCE'; }, []);
  const { data: projectList, loading } = useProjects();
  const [tag, setTag] = useState<string>('All');

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    projectList.forEach(p => p.tags.forEach(t => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return ['All', ...Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([t]) => t)];
  }, [projectList]);

  const filtered = useMemo(
    () => (tag === 'All' ? projectList : projectList.filter(p => p.tags.includes(tag))),
    [projectList, tag]
  );
  const [feature, ...rest] = filtered;

  return (
    <div className="bg-brand-black min-h-screen">
      <PageHeader
        index="03"
        eyebrow="Projects"
        title={<>Built in the open,<br /><span className="text-brand-cyan">by the club</span></>}
        description="Production utilities, developer tools and experiments built by Accelerate members. Every project links to its source — fork it, break it, improve it."
      />

      <section className="py-14 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2 mb-12" role="tablist" aria-label="Filter by technology">
              {allTags.map(t => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tag === t}
                  onClick={() => setTag(t)}
                  className={`pill-btn pill-btn--sm shrink-0 ${tag === t ? 'pill-btn--solid' : ''}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="Loading projects">
              {[0, 1].map(i => <div key={i} className="h-64 bg-brand-surface animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-dashed border-brand-border-strong py-20 text-center">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-brand-muted">No projects tagged “{tag}” yet.</p>
            </div>
          ) : (
            <>
              {feature && (
                <Reveal>
                  <article className="group panel panel-lift grid grid-cols-1 lg:grid-cols-12 overflow-hidden mb-6">
                    <div className="relative lg:col-span-5 min-h-[260px] overflow-hidden border-b lg:border-b-0 lg:border-r border-brand-border">
                      <ProjectArtwork project={feature} index={0} />
                      {feature.featured && (
                        <span className="absolute top-4 left-4 pill-chip !text-brand-cyan !border-brand-cyan/40 !bg-brand-black/70">Featured</span>
                      )}
                    </div>
                    <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-center">
                      <TiltHeading
                        as="h2"
                        className="display text-brand-white text-[clamp(2rem,4vw,3.5rem)]"
                        lines={[feature.title]}
                      />
                      <p className="mt-4 text-brand-muted leading-relaxed max-w-2xl">{feature.longDescription || feature.description}</p>
                      <div className="mt-6 flex flex-wrap gap-1.5">
                        {feature.tags.map(t => (
                          <span key={t} className="pill-chip">{t}</span>
                        ))}
                      </div>
                      <div className="mt-8 flex flex-wrap items-center gap-4">
                        <Link to={`/projects/${feature.slug}`} className="group/link inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase text-brand-cyan hover:text-brand-white transition-colors">
                          View case study <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                        </Link>
                        {feature.github && (
                          <a href={feature.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] uppercase text-brand-muted hover:text-white transition-colors">
                            <GithubIcon className="w-3.5 h-3.5" /> Source
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              )}

              <div className="space-y-0 border-t border-brand-border">
                {rest.map((p, i) => (
                  <Reveal key={p.slug} delay={Math.min(i * 0.04, 0.2)}>
                    <article className="group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center py-7 border-b border-brand-border px-2 -mx-2 hover:bg-brand-surface/60 transition-colors">
                      <span className="hidden md:block md:col-span-1 ghost-num text-2xl" aria-hidden="true">{String(filtered.indexOf(p)).padStart(2, '0')}</span>
                      <div className="md:col-span-5">
                        <Link to={`/projects/${p.slug}`}>
                          <h3 className="display text-brand-white text-2xl leading-[0.9] group-hover:text-brand-cyan transition-colors">{p.title}</h3>
                        </Link>
                        <p className="mt-2 text-sm text-brand-muted leading-relaxed line-clamp-2">{p.description}</p>
                      </div>
                      <div className="md:col-span-3 flex flex-wrap gap-1.5">
                        {p.tags.slice(0, 3).map(t => (
                          <span key={t} className="pill-chip">{t}</span>
                        ))}
                      </div>
                      <div className="md:col-span-3 flex md:justify-end items-center gap-5">
                        {p.github && (
                          <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} on GitHub`} className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase text-brand-muted hover:text-white transition-colors">
                            <GithubIcon className="w-4 h-4" /> GitHub
                          </a>
                        )}
                        <Link to={`/projects/${p.slug}`} aria-label={`View ${p.title}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border group-hover:border-brand-cyan group-hover:bg-brand-cyan/10 transition-colors">
                          <ArrowUpRight className="w-4 h-4 text-brand-muted group-hover:text-brand-cyan transition-colors" />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </>
          )}

          <Reveal>
            <div className="mt-16 panel p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <h2 className="display text-brand-white text-2xl sm:text-3xl">Building something?</h2>
                <p className="mt-2 text-sm text-brand-muted">Open-source projects by members get showcased here. Start with a PR.</p>
              </div>
              <Link to="/contribute" className="pill-btn shrink-0">
                How to contribute <ArrowRight className="w-4 h-4 text-brand-cyan" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Projects;
