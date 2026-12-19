import React from 'react';
import { Reveal } from './Reveal';
import PillMarquee from './PillMarquee';
import MosaicField from './MosaicField';
import TiltHeading from './TiltHeading';

interface PageHeaderProps {
  eyebrow: string;
  index?: string;
  title: React.ReactNode;
  description?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ eyebrow, index, title, description, children }) => (
  <header className="relative border-b border-brand-border bg-brand-black overflow-hidden">
    <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-60" aria-hidden="true" />
    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] md:block border-l border-brand-border" aria-hidden="true">
      <MosaicField variant="violet" className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-black via-brand-black/25 to-brand-black/70" />
    </div>
    <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 sm:pt-36 lg:pt-40 pb-12 lg:pb-16">
      <Reveal>
        <p className="section-label relative">
          {index && <span className="text-brand-faint">[ {index} ]</span>}
          {eyebrow}
        </p>
        <TiltHeading
          as="h1"
          lines={[title]}
          maxTilt={2.4}
          className="relative mt-6 display text-brand-white text-[clamp(2.9rem,8.8vw,7.5rem)] max-w-[16ch]"
        />
        {description && (
          <p className="relative mt-6 max-w-2xl text-sm sm:text-base text-brand-muted leading-relaxed">{description}</p>
        )}
        {children}
      </Reveal>
    </div>
    <div className="relative border-t border-brand-border bg-brand-abyss py-2.5">
      <PillMarquee />
    </div>
  </header>
);

export default PageHeader;
