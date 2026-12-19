import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { resources } from '../data/resources';
import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { useState } from 'react';

type CategoryType = 'All' | 'Beginner' | 'Web Development' | 'AI / ML' | 'Cybersecurity' | 'Competitive Programming' | 'GitHub & Open Source' | 'Hackathons';

export const Resources: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryType>('All');

  const categories: CategoryType[] = [
    'All',
    'Beginner',
    'Web Development',
    'AI / ML',
    'Cybersecurity',
    'Competitive Programming',
    'GitHub & Open Source',
    'Hackathons'
  ];

  const filteredResources = activeCategory === 'All'
    ? resources
    : resources.filter(r => r.category === activeCategory || (activeCategory === 'Beginner' && r.level === 'Beginner'));

  const getDifficultyStyles = (level: string) => {
    switch (level) {
      case 'Beginner':
        return '!text-emerald-300 !border-emerald-400/30 !bg-emerald-400/10';
      case 'Intermediate':
        return '!text-brand-cyan !border-brand-cyan/30 !bg-brand-cyan/10';
      case 'Advanced':
        return '!text-brand-purple !border-brand-purple/30 !bg-brand-purple/10';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-brand-black">
      <PageHeader
        eyebrow="Curated Learning Index"
        title={<>Learning <span className="text-brand-cyan">Library</span></>}
        description="A directory of learning pathways, documentation sites, and roadmaps curated by technical leads to support active engineering exploration."
      />

      <section className="py-14 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Categories Bar */}
          <Reveal>
            <div className="flex flex-wrap items-center justify-start gap-2 mb-12">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`pill-btn pill-btn--sm ${activeCategory === cat ? 'pill-btn--solid' : ''}`}
              >
                {cat}
              </button>
            ))}
            </div>
          </Reveal>

          {/* Resources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="wait">
              {filteredResources.map((res) => (
                <motion.div
                  initial={{ opacity: 0, y: 22, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  key={res.title}
                  className="panel panel-lift p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5 gap-2">
                      <span className="pill-chip !text-brand-cyan !border-brand-cyan/30">
                        {res.category}
                      </span>
                      <span className={`pill-chip ${getDifficultyStyles(res.level)}`}>
                        {res.level}
                      </span>
                    </div>

                    <h3 className="display text-brand-white text-2xl leading-[0.9] mb-3">
                      {res.title}
                    </h3>
                    <p className="text-brand-muted text-sm leading-relaxed mb-6">
                      {res.description}
                    </p>
                  </div>

                  <a
                    href={res.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="arrow-link mt-auto"
                  >
                    <span>Access resource</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredResources.length === 0 && (
            <div className="text-center py-20 font-mono text-xs text-brand-muted uppercase tracking-[0.18em]">
              No resources match this selection.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
export default Resources;
