import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Lock } from 'lucide-react';
import { GithubIcon, LinkedinIcon, InstagramIcon } from './BrandIcons';
import logo from '../assets/logo.jpg';
import { useRecruitmentOpen } from '../lib/data';

const EXPLORE = [
  { label: 'About', to: '/about' },
  { label: 'Events', to: '/events' },
  { label: 'Projects', to: '/projects' },
  { label: 'Team', to: '/team' }
];

const BUILD = [
  { label: 'Recruitment', to: '/recruitment' },
  { label: 'Contribute', to: '/contribute' },
  { label: 'Learning Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' }
];

const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/accelerate-rvce' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/accelerate-rvce/posts/?feedView=all' },
  { label: 'Instagram', href: 'https://www.instagram.com/accelerate_rvce/' }
];

export const Footer: React.FC = () => {
  const { data: recruitmentOpen } = useRecruitmentOpen();

  return (
    <footer className="bg-brand-black border-t border-brand-border overflow-hidden">
      {/* Huge wordmark */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 lg:pt-20">
        <div className="flex items-end justify-between gap-6 border-b border-brand-border pb-6">
          <h2 className="display text-brand-white text-[clamp(3rem,15.5vw,14rem)] leading-[0.76] select-none">
            Accelerate<span className="text-brand-cyan">.</span>
          </h2>
          <span className="hidden sm:block font-mono text-[10px] tracking-[0.24em] uppercase text-brand-faint pb-2 shrink-0">
            (©{new Date().getFullYear()})
          </span>
        </div>
      </div>

      {/* CTA blocks */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 border border-brand-border">
          <Link to="/recruitment" className="group flex items-center justify-between gap-4 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-brand-border hover:bg-brand-surface transition-colors">
            <div className="flex items-center gap-5">
              <span className="flex w-14 h-14 sm:w-16 sm:h-16 shrink-0 items-center justify-center bg-brand-cyan text-brand-black transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                <ArrowUpRight className="w-6 h-6" />
              </span>
              <span>
                <span className="block font-display font-bold uppercase text-brand-white text-2xl sm:text-3xl leading-[0.88] tracking-[-0.02em]">
                  {recruitmentOpen ? 'Apply now' : 'Join the club'}
                </span>
                <span className="mt-1.5 block font-mono text-[10px] tracking-[0.18em] uppercase text-brand-muted">
                  Student-led · Faculty-guided
                </span>
              </span>
            </div>
            <ArrowRight className="w-5 h-5 text-brand-faint group-hover:text-brand-cyan transition-colors shrink-0" />
          </Link>
          <a href="https://github.com/accelerate-rvce" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 p-6 sm:p-8 hover:bg-brand-surface transition-colors">
            <div className="flex items-center gap-5">
              <span className="flex w-14 h-14 sm:w-16 sm:h-16 shrink-0 items-center justify-center bg-brand-purple text-brand-white transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                <GithubIcon className="w-6 h-6" />
              </span>
              <span>
                <span className="block font-display font-bold uppercase text-brand-white text-2xl sm:text-3xl leading-[0.88] tracking-[-0.02em]">
                  Contribute on GitHub
                </span>
                <span className="mt-1.5 block font-mono text-[10px] tracking-[0.18em] uppercase text-brand-muted">
                  Open source · Built in the open
                </span>
              </span>
            </div>
            <ArrowRight className="w-5 h-5 text-brand-faint group-hover:text-brand-purple transition-colors shrink-0" />
          </a>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-brand-border">
          <div className="md:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 flex items-center justify-center overflow-hidden border border-brand-border">
                <img src={logo} alt="" className="w-full h-full object-cover" />
              </span>
              <span className="leading-none">
                <span className="block font-display font-bold text-base tracking-[0.04em] text-brand-white uppercase">Accelerate</span>
                <span className="mt-1.5 block font-mono text-[8px] tracking-[0.28em] text-brand-faint uppercase">CS Club · RVCE</span>
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-[0.24em] text-brand-cyan uppercase">Innovate · Connect · Inspire</p>
            <p className="text-sm text-brand-muted leading-relaxed max-w-xs">
              The Computer Science Club of RV College of Engineering — a student community building,
              learning and shipping in the open since 2023.
            </p>
            <address className="not-italic font-mono text-[10px] tracking-[0.08em] text-brand-faint leading-relaxed uppercase">
              RV College of Engineering, Mysore Road<br />Bengaluru, Karnataka 560059
            </address>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 gap-8 md:col-span-8" aria-label="Footer">
            <div>
              <h3 className="font-mono text-[10px] font-medium text-brand-cyan uppercase tracking-[0.2em] mb-5">[ Explore ]</h3>
              <ul className="space-y-3">
                {EXPLORE.map(l => (
                  <li key={l.to}>
                    <Link to={l.to} className="font-display font-semibold text-base uppercase tracking-[0.03em] text-brand-muted hover:text-brand-white transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[10px] font-medium text-brand-cyan uppercase tracking-[0.2em] mb-5">[ Get involved ]</h3>
              <ul className="space-y-3">
                {BUILD.map(l => (
                  <li key={l.to}>
                    <Link to={l.to} className="group inline-flex items-center font-display font-semibold text-base uppercase tracking-[0.03em] text-brand-muted hover:text-brand-white transition-colors">
                      {l.label}
                      {l.to === '/recruitment' && recruitmentOpen && (
                        <span className="ml-2 font-mono text-[8px] uppercase tracking-widest text-emerald-300 border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 rounded-full">Open</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[10px] font-medium text-brand-cyan uppercase tracking-[0.2em] mb-5">[ Connect ]</h3>
              <ul className="space-y-3">
                {SOCIALS.map(s => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center font-display font-semibold text-base uppercase tracking-[0.03em] text-brand-muted hover:text-brand-white transition-colors">
                      {s.label}
                      <ArrowUpRight className="w-3 h-3 ml-1 text-brand-cyan opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </li>
                ))}
                <li>
                  <a href="https://rvce.edu.in" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center font-display font-semibold text-base uppercase tracking-[0.03em] text-brand-muted hover:text-brand-white transition-colors">
                    RVCE <ArrowUpRight className="w-3 h-3 ml-1 text-brand-cyan opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] tracking-[0.08em] text-brand-faint uppercase">
          <p>© {new Date().getFullYear()} Accelerate RVCE. Affiliated with RV College of Engineering, Bengaluru.</p>
          <div className="flex items-center gap-5">
            <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-brand-muted hover:text-brand-cyan transition-colors tracking-[0.18em]" aria-label="Administrator login">
              <Lock className="w-3 h-3" /> Admin
            </Link>
            <a href="https://github.com/accelerate-rvce" target="_blank" rel="noopener noreferrer" aria-label="Accelerate on GitHub" className="text-brand-muted hover:text-brand-white transition-colors">
              <GithubIcon className="w-4 h-4" />
            </a>
            <a href="https://www.linkedin.com/company/accelerate-rvce/posts/?feedView=all" target="_blank" rel="noopener noreferrer" aria-label="Accelerate on LinkedIn" className="text-brand-muted hover:text-brand-white transition-colors">
              <LinkedinIcon className="w-4 h-4" />
            </a>
            <a href="https://www.instagram.com/accelerate_rvce/" target="_blank" rel="noopener noreferrer" aria-label="Accelerate on Instagram" className="text-brand-muted hover:text-brand-white transition-colors">
              <InstagramIcon className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
