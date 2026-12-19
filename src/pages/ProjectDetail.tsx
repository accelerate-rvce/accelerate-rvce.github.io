import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Users } from 'lucide-react';
import { GithubIcon } from '../components/BrandIcons';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';
import ParallaxMedia from '../components/ParallaxMedia';
import { useProjects } from '../lib/data';
import { absoluteAsset } from '../lib/api';

export const ProjectDetail: React.FC = () => {
  const { slug } = useParams();
  const { data: projectList, loading } = useProjects();
  const project = useMemo(() => projectList.find(p => p.slug === slug), [projectList, slug]);

  useEffect(() => {
    document.title = project ? `${project.title} — Accelerate RVCE` : 'Project — Accelerate RVCE';
  }, [project]);

  if (loading) {
    return (
      <div className="pt-28 sm:pt-32 pb-24 bg-brand-black min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4" aria-label="Loading project">
          <div className="h-4 w-40 bg-brand-surface rounded animate-pulse" />
          <div className="h-14 w-2/3 bg-brand-surface rounded animate-pulse" />
          <div className="h-64 bg-brand-surface rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="pt-36 pb-28 bg-brand-black min-h-screen blueprint-grid">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-brand-cyan">404 // Project not found</p>
          <h1 className="mt-5 display text-brand-white text-4xl sm:text-5xl">This project isn't in the showcase (yet).</h1>
          <p className="mt-4 text-brand-muted">It may have been renamed or removed. Browse everything the club has built:</p>
          <Link to="/projects" className="pill-btn pill-btn--solid mt-8">
            <ArrowLeft className="w-4 h-4" /> All projects
          </Link>
        </div>
      </div>
    );
  }

  const related = projectList.filter(p => p.slug !== project.slug && p.tags.some(t => project.tags.includes(t))).slice(0, 3);
  const fallbackRelated = related.length ? related : projectList.filter(p => p.slug !== project.slug).slice(0, 3);

  return (
    <div className="pt-28 sm:pt-32 pb-24 bg-brand-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/projects" className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-widest uppercase text-brand-muted hover:text-brand-cyan transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> All projects
        </Link>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <Reveal>
              {project.featured && (
                <p className="section-label">Featured project</p>
              )}
              <TiltHeading
                as="h1"
                className="mt-3 display text-brand-white text-[clamp(2.6rem,6.5vw,5.5rem)]"
                lines={[project.title]}
              />
              <p className="mt-6 text-base sm:text-lg text-brand-muted leading-relaxed">{project.description}</p>
              {project.longDescription && project.longDescription !== project.description && (
                <p className="mt-4 text-brand-muted leading-relaxed whitespace-pre-line">{project.longDescription}</p>
              )}
            </Reveal>

            <Reveal className="mt-10">
              <div className="relative panel overflow-hidden min-h-[300px] bg-brand-surface blueprint-grid">
                {project.image ? (
                  <ParallaxMedia
                    src={absoluteAsset(project.image) ?? ''}
                    alt={project.title}
                    className="w-full h-[clamp(280px,50vh,520px)]"
                  />
                ) : (
                  <div className="flex items-center justify-center h-[300px] sm:h-[360px]">
                    <svg className="w-40 h-40 text-brand-cyan/40" viewBox="0 0 200 200" fill="none" aria-hidden="true">
                      <polygon points="100,14 174,57 174,143 100,186 26,143 26,57" stroke="currentColor" strokeWidth="2.5" />
                      <polygon points="100,44 148,72 148,128 100,156 52,128 52,72" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 6" />
                      <line x1="100" y1="14" x2="82" y2="104" stroke="currentColor" strokeWidth="2" />
                      <line x1="82" y1="104" x2="132" y2="96" stroke="currentColor" strokeWidth="2" />
                      <circle cx="100" cy="14" r="5" fill="currentColor" />
                      <circle cx="82" cy="104" r="4" fill="currentColor" />
                      <circle cx="132" cy="96" r="4" fill="currentColor" />
                    </svg>
                  </div>
                )}
              </div>
            </Reveal>
          </div>

          <aside className="lg:col-span-4">
            <Reveal delay={0.1}>
              <div className="panel p-6 space-y-6 lg:sticky lg:top-28">
                <div>
                  <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-brand-cyan">Technologies</h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.tags.map(t => (
                      <span key={t} className="pill-chip !text-brand-offwhite">{t}</span>
                    ))}
                  </div>
                </div>
                {project.contributors.length > 0 && (
                  <div>
                    <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-brand-cyan flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-brand-cyan" /> Contributors
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-sm text-brand-offwhite">
                      {project.contributors.map(c => <li key={c}>{c}</li>)}
                    </ul>
                  </div>
                )}
                <div className="space-y-2.5 pt-1">
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn--solid w-full">
                      <GithubIcon className="w-4 h-4" /> View on GitHub
                    </a>
                  )}
                  {project.demo && (
                    <a href={project.demo} target="_blank" rel="noopener noreferrer" className="pill-btn w-full">
                      Live demo <ExternalLink className="w-4 h-4 text-brand-cyan" />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          </aside>
        </div>

        {fallbackRelated.length > 0 && (
          <section className="mt-20 border-t border-brand-border pt-12">
            <Reveal>
              <div className="flex items-center justify-between mb-7">
                <h2 className="display text-brand-white text-2xl">Keep exploring</h2>
                <Link to="/projects" className="group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-brand-muted hover:text-brand-cyan transition-colors">
                  All projects <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {fallbackRelated.map(p => (
                <Link key={p.slug} to={`/projects/${p.slug}`} className="group panel panel-lift p-6">
                  <h3 className="font-display font-bold uppercase text-lg leading-none text-brand-white group-hover:text-brand-cyan transition-colors">{p.title}</h3>
                  <p className="mt-2 text-xs text-brand-muted leading-relaxed line-clamp-2">{p.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 3).map(t => (
                      <span key={t} className="pill-chip">{t}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
