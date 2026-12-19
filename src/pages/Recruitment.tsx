import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Send, AlertCircle, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { useRecruitmentOpen } from '../lib/data';
import { apiEnabled, submitApplication, type ApiError } from '../lib/api';

const INTERESTS = [
  'Software Development', 'AI / ML', 'Competitive Programming', 'Cybersecurity',
  'Design', 'Media & Content', 'Events & Sponsorship', 'Research'
];

const domains = [
  { name: 'Development', desc: 'Web, apps and systems projects — code reviews, shipped features, real deployments.' },
  { name: 'AI / ML', desc: 'Model experiments, datasets and applied intelligence projects.' },
  { name: 'Competitive Programming', desc: 'Algorithms training, contests and problem-solving circles.' },
  { name: 'Cybersecurity', desc: 'Web security labs, CTF preparation and defence-first engineering.' },
  { name: 'Design & Media', desc: 'Visual systems, event coverage and the club\u2019s public identity.' },
  { name: 'Events & Sponsorship', desc: 'Running hackathons and workshops end-to-end.' }
];

const inputCls = 'field-input';
const labelCls = 'field-label';

export const Recruitment: React.FC = () => {
  useEffect(() => { document.title = 'Recruitment — Accelerate RVCE'; }, []);
  const { data: open, loading, live } = useRecruitmentOpen();

  const [form, setForm] = useState({
    name: '', email: '', usn: '', semester: '', skills: '', experience: '', motivation: '', portfolioUrl: ''
  });
  const [interests, setInterests] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const toggleInterest = (interest: string) =>
    setInterests(prev => (prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (!form.usn.trim()) errs.usn = 'USN is required.';
    if (!form.semester) errs.semester = 'Select your current semester.';
    if (interests.length === 0) errs.interests = 'Pick at least one area of interest.';
    if (form.skills.trim().length < 3) errs.skills = 'Tell us briefly about your technical skills.';
    if (form.motivation.trim().length < 20) errs.motivation = 'Give us a little more detail (min. 20 characters).';
    if (form.portfolioUrl.trim() && !/^https?:\/\//i.test(form.portfolioUrl.trim())) errs.portfolioUrl = 'Portfolio link must start with http(s)://.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!apiEnabled) { setSubmitError('Applications are not connected to a backend yet. Please try again later or reach us on LinkedIn/Instagram.'); return; }
    if (!validate()) return;
    setSubmitting(true);
    try {
      await submitApplication({
        name: form.name.trim(),
        email: form.email.trim(),
        usn: form.usn.trim(),
        semester: form.semester,
        interests,
        skills: form.skills.trim(),
        experience: form.experience.trim(),
        motivation: form.motivation.trim(),
        portfolioUrl: form.portfolioUrl.trim() || undefined
      });
      setSubmitted(true);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fields) setErrors(apiErr.fields);
      if (apiErr.status === 409) setSubmitError('An application with this email/USN already exists. Only one application per student is accepted.');
      else if (apiErr.status === 403) setSubmitError('Applications are currently closed.');
      else setSubmitError(apiErr.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-black min-h-screen">
      <PageHeader
        index="04"
        eyebrow="Recruitment"
        title={<>Join <span className="text-brand-cyan">Accelerate</span></>}
        description="We recruit across development, AI/ML, competitive programming, cybersecurity, design, media and events. You bring curiosity — we bring projects, mentors and a team that ships."
      >
        <div className="mt-7 inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.18em] uppercase">
          <span className={`w-2 h-2 rounded-full ${open ? 'bg-emerald-400 animate-pulse-dot' : 'bg-brand-faint'}`} aria-hidden="true" />
          <span className={open ? 'text-emerald-300' : 'text-brand-muted'}>
            {loading ? 'Checking application status…' : open ? 'Applications are open' : 'Applications are currently closed'}
          </span>
        </div>
      </PageHeader>

      <section className="py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-12">
            <Reveal>
              <p className="section-label mb-4"><span className="text-brand-faint">[ 01 ]</span> Why join?</p>
              <ul className="mt-5 space-y-3.5 text-sm text-brand-muted leading-relaxed">
                {[
                  'Work in a domain team with a named track and peer code reviews.',
                  'Ship real projects you can put on your resume and GitHub.',
                  'Mentor juniors and run workshops — leadership experience early.',
                  'A network across batches and branches that outlasts college.'
                ].map(item => (
                  <li key={item} className="flex gap-3">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-brand-cyan mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="section-label mb-4"><span className="text-brand-faint">[ 02 ]</span> Domains</p>
              <div className="mt-4 border-t border-brand-border">
                {domains.map((d, i) => (
                  <div key={d.name} className="flex gap-5 border-b border-brand-border py-4">
                    <span className="font-mono text-xs text-brand-cyan pt-0.5">0{i + 1}</span>
                    <div>
                      <h3 className="font-display font-bold uppercase text-lg leading-none tracking-[-0.01em] text-brand-white">{d.name}</h3>
                      <p className="mt-1.5 text-sm text-brand-muted leading-relaxed">{d.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="section-label mb-4"><span className="text-brand-faint">[ 03 ]</span> What we expect</p>
              <ul className="mt-5 space-y-3.5 text-sm text-brand-muted leading-relaxed list-none">
                {[
                  'Consistency over genius — show up weekly and finish what you start.',
                  'Basic familiarity with one stack or a hunger to learn one fast.',
                  'Willingness to share work publicly: demos, PRs, write-ups.',
                  'Respect for the community\u2019s code of collaboration.'
                ].map(item => (
                  <li key={item} className="flex gap-3">
                    <span className="text-brand-cyan mt-0.5" aria-hidden="true">—</span><span>{item}</span>
                  </li>
                ))}
              </ul>
              <h3 className="mt-8 font-display font-bold uppercase text-lg text-brand-white">Process</h3>
              <ol className="mt-3 space-y-2 text-sm text-brand-muted">
                <li><span className="font-mono text-brand-cyan text-xs">01</span> — Apply below while applications are open.</li>
                <li><span className="font-mono text-brand-cyan text-xs">02</span> — Short screening conversation with a domain head.</li>
                <li><span className="font-mono text-brand-cyan text-xs">03</span> — A small task or trial project with your team.</li>
                <li><span className="font-mono text-brand-cyan text-xs">04</span> — Onboarding into your domain team.</li>
              </ol>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              {submitted ? (
                <div className="border border-emerald-400/30 bg-emerald-400/[0.04] p-10 text-center">
                  <CheckCircle2 className="w-12 h-12 text-emerald-300 mx-auto" />
                  <h2 className="mt-5 display text-brand-white text-3xl">Application received</h2>
                  <p className="mt-3 text-sm text-brand-muted leading-relaxed max-w-md mx-auto">
                    Thanks, {form.name.split(' ')[0]}. Your application is with the recruitment team —
                    watch your inbox for next steps. (One application per student; duplicates are rejected automatically.)
                  </p>
                  <Link to="/" className="pill-btn mt-7">
                    Back to home <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : !open ? (
                <div className="panel p-10 text-center">
                  <span className="mx-auto flex w-14 h-14 items-center justify-center rounded-full border border-brand-border bg-brand-black">
                    <Lock className="w-6 h-6 text-brand-faint" />
                  </span>
                  <h2 className="mt-6 display text-brand-white text-3xl">Applications are closed</h2>
                  <p className="mt-3 text-sm text-brand-muted leading-relaxed max-w-md mx-auto">
                    Recruitment opens in waves through the academic year. While closed, the fastest way
                    to get ready is to attend our workshops and contribute on GitHub — both count.
                    {live ? '' : ' (Status shown from bundled site data until the live API is connected.)'}
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link to="/events" className="pill-btn pill-btn--solid">
                      Explore events
                    </Link>
                    <Link to="/contact" className="pill-btn">
                      Register interest
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="panel p-6 sm:p-8 space-y-6">
                  <div>
                    <h2 className="display text-brand-white text-3xl">Application form</h2>
                    <p className="mt-2 text-sm text-brand-muted">Your details are visible only to club administrators.</p>
                  </div>

                  {submitError && (
                    <p role="alert" className="flex items-start gap-2 rounded border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {submitError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="app-name" className={labelCls}>Full name *</label>
                      <input id="app-name" className={inputCls} value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" />
                      {errors.name && <p className="mt-1.5 text-xs text-red-300">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="app-email" className={labelCls}>College email *</label>
                      <input id="app-email" type="email" className={inputCls} value={form.email} onChange={set('email')} placeholder="you@rvce.edu.in" autoComplete="email" />
                      {errors.email && <p className="mt-1.5 text-xs text-red-300">{errors.email}</p>}
                    </div>
                    <div>
                      <label htmlFor="app-usn" className={labelCls}>USN *</label>
                      <input id="app-usn" className={inputCls} value={form.usn} onChange={set('usn')} placeholder="1RV22CS001" />
                      {errors.usn && <p className="mt-1.5 text-xs text-red-300">{errors.usn}</p>}
                    </div>
                    <div>
                      <label htmlFor="app-semester" className={labelCls}>Current semester *</label>
                      <select id="app-semester" className={inputCls} value={form.semester} onChange={set('semester')}>
                        <option value="">Select…</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={String(s)}>Semester {s}</option>)}
                      </select>
                      {errors.semester && <p className="mt-1.5 text-xs text-red-300">{errors.semester}</p>}
                    </div>
                  </div>

                  <fieldset>
                    <legend className={labelCls}>Areas of interest *</legend>
                    <div className="flex flex-wrap gap-2">
                      {INTERESTS.map(interest => {
                        const active = interests.includes(interest);
                        return (
                          <button
                            key={interest}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleInterest(interest)}
                            className={`pill-btn pill-btn--sm ${active ? 'pill-btn--solid' : ''}`}
                          >
                            {interest}
                          </button>
                        );
                      })}
                    </div>
                    {errors.interests && <p className="mt-1.5 text-xs text-red-300">{errors.interests}</p>}
                  </fieldset>

                  <div>
                    <label htmlFor="app-skills" className={labelCls}>Technical skills *</label>
                    <input id="app-skills" className={inputCls} value={form.skills} onChange={set('skills')} placeholder="e.g. Python, React basics, Git" />
                    {errors.skills && <p className="mt-1.5 text-xs text-red-300">{errors.skills}</p>}
                  </div>

                  <div>
                    <label htmlFor="app-experience" className={labelCls}>Relevant experience (optional)</label>
                    <textarea id="app-experience" rows={3} className={inputCls} value={form.experience} onChange={set('experience')} placeholder="Projects, courses, hackathons, clubs…" />
                  </div>

                  <div>
                    <label htmlFor="app-motivation" className={labelCls}>Why Accelerate? *</label>
                    <textarea id="app-motivation" rows={4} className={inputCls} value={form.motivation} onChange={set('motivation')} placeholder="What do you want to build or learn with us?" />
                    {errors.motivation && <p className="mt-1.5 text-xs text-red-300">{errors.motivation}</p>}
                  </div>

                  <div>
                    <label htmlFor="app-portfolio" className={labelCls}>GitHub / portfolio link (optional)</label>
                    <input id="app-portfolio" className={inputCls} value={form.portfolioUrl} onChange={set('portfolioUrl')} placeholder="https://github.com/you" />
                    {errors.portfolioUrl && <p className="mt-1.5 text-xs text-red-300">{errors.portfolioUrl}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="pill-btn pill-btn--solid disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" /> {submitting ? 'Submitting…' : 'Submit application'}
                  </button>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Recruitment;
