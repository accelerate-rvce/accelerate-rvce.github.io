import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import TiltHeading from '../components/TiltHeading';

export const Contribute: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const gitSteps = [
    {
      id: "01",
      title: "Find a repository",
      desc: "Browse our active projects on the Accelerate GitHub organization and pick an open issue or feature request that matches your stack.",
      cmd: null
    },
    {
      id: "02",
      title: "Fork and clone",
      desc: "Fork the project to your GitHub account, then clone it locally to set up your staging workspace.",
      cmd: "git clone https://github.com/YOUR_USERNAME/example-repo.git"
    },
    {
      id: "03",
      title: "Create branch",
      desc: "Check out a new, descriptively named branch for your modifications (e.g. 'feature/navbar-a11y' or 'fix/resource-filtering').",
      cmd: "git checkout -b feature/your-feature-name"
    },
    {
      id: "04",
      title: "Build and test",
      desc: "Make your edits, check for TypeScript validation errors, run local tests, and ensure compilation runs error-free.",
      cmd: "npm run build"
    },
    {
      id: "05",
      title: "Push changes",
      desc: "Commit your code following precise commits criteria and push your branch to your personal fork.",
      cmd: "git push origin feature/your-feature-name"
    },
    {
      id: "06",
      title: "Open pull request",
      desc: "Navigate to the base repository, select your branch, and launch a Pull Request. Provide a concise technical review of your edits.",
      cmd: null
    },
    {
      id: "07",
      title: "Review and merge",
      desc: "Once a Core Team member reviews and approves your PR, the changes are merged into the main branch and automatically deployed.",
      cmd: null
    }
  ];

  const guidelines = [
    { title: "Commit standard", rule: "Write imperative commits: 'feat: add radix tabs' instead of 'Added radix tabs' or 'more commits'." },
    { title: "Typographic discipline", rule: "Ensure proper responsive headers scale and consistent margins. Do not introduce arbitrary absolute positioning." },
    { title: "Clean Compilation", rule: "The repository compiles under strict TypeScript compiler rules. Clean up unused imports, dead variables, or console statements before pushing." },
    { title: "No inline gradients", rule: "Adhere to color tokens defined in index.css. Avoid styling elements with random background gradient flows." }
  ];

  return (
    <div className="min-h-screen bg-brand-black">
      <PageHeader
        eyebrow="Contributor Workspace"
        title={<>How to <span className="text-brand-cyan">contribute</span></>}
        description="Accelerate is driven by student contributors. Follow our technical pipeline to review open repositories, write code, and ship features."
      />

      <section className="py-14 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Radix Tabs Implementation */}
          <Tabs.Root defaultValue="workflow" className="w-full">
            <Tabs.List className="flex flex-wrap gap-2 mb-10">
              <Tabs.Trigger
                value="workflow"
                className="pill-btn pill-btn--sm data-[state=active]:bg-brand-cyan data-[state=active]:text-brand-black data-[state=active]:border-brand-cyan"
              >
                Git Workflow
              </Tabs.Trigger>
              <Tabs.Trigger
                value="guidelines"
                className="pill-btn pill-btn--sm data-[state=active]:bg-brand-cyan data-[state=active]:text-brand-black data-[state=active]:border-brand-cyan"
              >
                Coding Guidelines
              </Tabs.Trigger>
            </Tabs.List>

            {/* Workflow Tab Content */}
            <Tabs.Content value="workflow" className="space-y-4 outline-none">
              {gitSteps.map((step, idx) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="panel p-5 sm:p-6 flex items-start gap-5"
                >
                  <span className="font-mono text-xs text-brand-cyan font-bold pt-1">{step.id}</span>
                  <div className="flex-grow space-y-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-brand-white uppercase tracking-[-0.01em] leading-none">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm text-brand-muted leading-relaxed">
                        {step.desc}
                      </p>
                    </div>

                    {step.cmd && (
                      <div className="relative flex items-center justify-between p-3.5 bg-brand-black border border-brand-border font-mono text-[11px] text-brand-offwhite">
                        <span className="overflow-x-auto whitespace-nowrap scrollbar-none pr-12">{step.cmd}</span>
                        <button
                          onClick={() => copyToClipboard(step.cmd || '', step.id)}
                          className="absolute right-3 p-1.5 rounded hover:bg-brand-card text-brand-muted hover:text-brand-cyan transition-colors cursor-pointer"
                          aria-label="Copy code command"
                        >
                          {copiedId === step.id ? (
                            <Check className="w-3.5 h-3.5 text-brand-cyan" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </Tabs.Content>

            {/* Guidelines Tab Content */}
            <Tabs.Content value="guidelines" className="space-y-4 outline-none">
              {guidelines.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="panel p-6 space-y-2"
                >
                  <span className="font-mono text-[10px] text-brand-cyan uppercase tracking-[0.16em] font-semibold">
                    0{idx + 1} // {item.title}
                  </span>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {item.rule}
                  </p>
                </motion.div>
              ))}
            </Tabs.Content>
          </Tabs.Root>

          {/* Resources Section */}
          <Reveal className="mt-16 pt-10 border-t border-brand-border space-y-6">
            <div>
              <TiltHeading
                as="h2"
                className="display text-brand-white text-2xl sm:text-3xl uppercase"
                lines={[<>Guidelines &amp; Discussions</>]}
              />
              <p className="text-brand-muted text-sm leading-relaxed mt-2">
                Read our organization-wide standard operating procedures before making submissions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "CONTRIBUTING.md", link: "https://github.com/accelerate-rvce" },
                { title: "CODE_OF_CONDUCT.md", link: "https://github.com/accelerate-rvce" },
                { title: "Discussions", link: "https://github.com/accelerate-rvce" },
                { title: "Open Issues", link: "https://github.com/accelerate-rvce" }
              ].map(item => (
                <a
                  key={item.title}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group panel panel-lift flex items-center justify-between p-5"
                >
                  <span className="font-mono text-xs text-brand-muted group-hover:text-brand-white transition-colors uppercase tracking-[0.1em]">
                    {item.title}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-brand-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
export default Contribute;
