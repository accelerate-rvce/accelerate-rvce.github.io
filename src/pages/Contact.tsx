import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, MapPin, Send } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { GithubIcon, LinkedinIcon, InstagramIcon } from '../components/BrandIcons';
import { apiEnabled, submitContact, type ApiError } from '../lib/api';

const inputCls = 'field-input';
const labelCls = 'field-label';

const channels = [
  {
    name: 'GitHub Organisation',
    desc: 'Code, issues and pull requests — the fastest way to contribute.',
    href: 'https://github.com/accelerate-rvce',
    icon: <GithubIcon className="w-5 h-5" />
  },
  {
    name: 'LinkedIn',
    desc: 'Event announcements, recaps and club milestones.',
    href: 'https://www.linkedin.com/company/accelerate-rvce/posts/?feedView=all',
    icon: <LinkedinIcon className="w-5 h-5" />
  },
  {
    name: 'Instagram',
    desc: 'Behind-the-scenes from workshops and hackathons.',
    href: 'https://www.instagram.com/accelerate_rvce/',
    icon: <InstagramIcon className="w-5 h-5" />
  }
];

export const Contact: React.FC = () => {
  useEffect(() => { document.title = 'Contact — Accelerate RVCE'; }, []);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.message.trim().length < 10) errs.message = 'Please write a little more (min. 10 characters).';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (!apiEnabled) {
      setError('The contact form backend is not connected yet. Reach us directly on GitHub, LinkedIn or Instagram — links on this page.');
      return;
    }
    setSending(true);
    try {
      await submitContact({ name: form.name.trim(), email: form.email.trim(), subject: form.subject.trim() || undefined, message: form.message.trim() });
      setSent(true);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fields) setErrors(apiErr.fields);
      setError(apiErr.message || 'Could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-brand-black min-h-screen">
      <PageHeader
        index="05"
        eyebrow="Contact"
        title={<>Talk to <span className="text-brand-purple">Accelerate</span></>}
        description="Questions about joining, speaking, sponsoring an event, or collaborating? Pick a channel — messages land with the core team."
      />

      <section className="py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <Reveal>
              <div className="panel p-7">
                <h2 className="flex items-center gap-2.5 display text-brand-white text-2xl">
                  <MapPin className="w-5 h-5 text-brand-cyan" /> Find us on campus
                </h2>
                <address className="mt-4 not-italic font-mono text-[11px] tracking-[0.06em] text-brand-muted leading-relaxed uppercase">
                  Accelerate — The Computer Science Club<br />
                  Department of Computer Science &amp; Engineering<br />
                  RV College of Engineering<br />
                  Mysore Road, RV Vidyaniketan Post<br />
                  Bengaluru, Karnataka 560059
                </address>
                <a href="https://rvce.edu.in" target="_blank" rel="noopener noreferrer" className="arrow-link mt-5">
                  rvce.edu.in <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </Reveal>

            <div className="space-y-3">
              {channels.map((c, i) => (
                <Reveal key={c.name} delay={i * 0.06}>
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className="group panel panel-lift flex items-start gap-4 p-5">
                    <span className="flex w-11 h-11 shrink-0 items-center justify-center border border-brand-border bg-brand-black text-brand-cyan group-hover:border-brand-cyan transition-colors">
                      {c.icon}
                    </span>
                    <span className="flex-grow">
                      <span className="flex items-center justify-between font-display font-bold uppercase text-lg leading-none tracking-[-0.01em] text-brand-white group-hover:text-brand-cyan transition-colors">
                        {c.name}
                        <ArrowUpRight className="w-4 h-4 text-brand-faint group-hover:text-brand-cyan transition-colors" />
                      </span>
                      <span className="mt-2 block text-sm text-brand-muted leading-relaxed">{c.desc}</span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              {sent ? (
                <div className="border border-emerald-400/30 bg-emerald-400/[0.04] p-10 text-center">
                  <CheckCircle2 className="w-12 h-12 text-emerald-300 mx-auto" />
                  <h2 className="mt-5 display text-brand-white text-3xl">Message sent</h2>
                  <p className="mt-3 text-sm text-brand-muted max-w-md mx-auto leading-relaxed">
                    Thanks for writing in — a core team member will get back to you at {form.email}.
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="panel p-6 sm:p-8 space-y-6">
                  <div>
                    <h2 className="display text-brand-white text-3xl">Send a message</h2>
                    <p className="mt-2 text-sm text-brand-muted">We usually reply within a few days during term time.</p>
                  </div>
                  {error && (
                    <p role="alert" className="flex items-start gap-2 rounded border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-name" className={labelCls}>Name *</label>
                      <input id="contact-name" className={inputCls} value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" />
                      {errors.name && <p className="mt-1.5 text-xs text-red-300">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="contact-email" className={labelCls}>Email *</label>
                      <input id="contact-email" type="email" className={inputCls} value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
                      {errors.email && <p className="mt-1.5 text-xs text-red-300">{errors.email}</p>}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className={labelCls}>Subject (optional)</label>
                    <input id="contact-subject" className={inputCls} value={form.subject} onChange={set('subject')} placeholder="Speaking at a workshop, sponsorship…" />
                  </div>
                  <div>
                    <label htmlFor="contact-message" className={labelCls}>Message *</label>
                    <textarea id="contact-message" rows={6} className={inputCls} value={form.message} onChange={set('message')} placeholder="How can we help?" />
                    {errors.message && <p className="mt-1.5 text-xs text-red-300">{errors.message}</p>}
                  </div>
                  <button type="submit" disabled={sending} className="pill-btn pill-btn--solid disabled:opacity-50">
                    <Send className="w-4 h-4" /> {sending ? 'Sending…' : 'Send message'}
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

export default Contact;
