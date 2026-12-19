import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { X, ArrowUpRight } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import logo from '../assets/logo.jpg';
import { useRecruitmentOpen } from '../lib/data';

const LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Events', to: '/events' },
  { label: 'Projects', to: '/projects' },
  { label: 'Team', to: '/team' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' }
];

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `relative flex items-center h-9 px-4 font-display font-semibold text-[13px] uppercase tracking-[0.06em] transition-colors border-r border-brand-border/70 last:border-r-0 ${isActive ? 'text-brand-black bg-brand-cyan' : 'text-brand-muted hover:text-brand-white hover:bg-brand-surface'}`;

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { data: recruitmentOpen } = useRecruitmentOpen();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    setMobileOpen(false);
  }

  const mobileLinks = [...LINKS, { label: 'Recruitment', to: '/recruitment' }, { label: 'Contribute', to: '/contribute' }];

  return (
    <nav
      aria-label="Primary"
      className={`fixed top-0 left-0 right-0 z-50 border-b bg-brand-black transition-colors duration-300 ${scrolled ? 'border-brand-border' : 'border-brand-border/60'}`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[72px]">
          <Link to="/" className="flex items-center gap-3 group shrink-0 pr-4 lg:pr-8 lg:h-full lg:border-r lg:border-brand-border/70" aria-label="Accelerate RVCE — home">
            <span className="w-9 h-9 flex items-center justify-center overflow-hidden border border-brand-border group-hover:border-brand-cyan transition-colors">
              <img src={logo} alt="" className="w-full h-full object-cover" />
            </span>
            <span className="leading-none">
              <span className="block font-display font-bold text-[17px] tracking-[0.04em] text-brand-white uppercase">Accelerate</span>
              <span className="mt-1.5 block font-mono text-[8px] tracking-[0.28em] text-brand-faint uppercase">CS Club · RVCE</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-stretch h-full flex-1 pl-2">
            {LINKS.map(l => (
              <NavLink key={l.to} to={l.to} className={linkCls} end={l.to === '/about' ? false : undefined}>
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-3 shrink-0 pl-6">
            <NavLink
              to="/recruitment"
              className={({ isActive }) =>
                `pill-btn pill-btn--sm ${isActive ? 'pill-btn--accent' : recruitmentOpen ? 'pill-btn--solid' : ''}`
              }
            >
              {recruitmentOpen ? 'Apply now' : 'Join us'}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </NavLink>
          </div>

          <div className="lg:hidden">
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger asChild>
                <button className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-brand-border-strong text-brand-offwhite hover:border-brand-cyan hover:text-brand-cyan transition-colors cursor-pointer" aria-label="Open menu">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Menu</span>
                  <span className="flex flex-col gap-1" aria-hidden="true">
                    <span className="block w-4 h-px bg-current" />
                    <span className="block w-4 h-px bg-current" />
                  </span>
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Content className="fixed inset-0 z-50 bg-brand-black overflow-y-auto px-5 sm:px-8 pt-5 pb-10 flex flex-col" aria-describedby={undefined}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-3">
                      <span className="w-9 h-9 flex items-center justify-center overflow-hidden border border-brand-border">
                        <img src={logo} alt="" className="w-full h-full object-cover" />
                      </span>
                      <span className="font-display font-bold text-base tracking-[0.04em] text-brand-white uppercase">Accelerate</span>
                    </span>
                    <Dialog.Close asChild>
                      <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-brand-border-strong text-brand-offwhite hover:border-brand-cyan hover:text-brand-cyan transition-colors cursor-pointer" aria-label="Close menu">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Close</span>
                        <X className="h-4 w-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <nav className="mt-12 flex flex-col" aria-label="Mobile">
                    {mobileLinks.map((l, i) => (
                      <NavLink
                        key={l.to + l.label}
                        to={l.to}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-4 py-4 border-b border-brand-border ${isActive ? 'text-brand-cyan' : 'text-brand-offwhite'}`
                        }
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-mono text-[10px] tracking-[0.18em] text-brand-faint">0{i + 1}</span>
                          <span className="font-display font-bold uppercase text-[clamp(2rem,9vw,3.25rem)] leading-[0.86] tracking-[-0.02em]">{l.label}</span>
                        </span>
                        <ArrowUpRight className="w-5 h-5 shrink-0" />
                      </NavLink>
                    ))}
                  </nav>

                  <div className="mt-auto pt-12 flex flex-col gap-3">
                    <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-brand-faint">Innovate · Connect · Inspire</p>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-brand-faint">Est. 2023 — RVCE, Bengaluru</p>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
