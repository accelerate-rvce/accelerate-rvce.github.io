import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, AlertCircle } from 'lucide-react';
import { apiEnabled, apiRequest, setToken, getToken } from '../../lib/api';
import logo from '../../assets/logo.jpg';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = 'Admin Login — Accelerate RVCE'; }, []);

  useEffect(() => {
    if (!apiEnabled || !getToken()) return;
    apiRequest<{ email: string }>('/api/auth/me', { auth: true })
      .then(() => navigate('/admin', { replace: true }))
      .catch(() => setToken(null));
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiRequest<{ token: string }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password }
      });
      setToken(res.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 blueprint-grid [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-widest uppercase text-brand-muted hover:text-brand-cyan transition-colors mb-8">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to site
        </Link>
        <div className="rounded-lg border border-brand-border bg-brand-surface p-8">
          <div className="flex items-center gap-3 mb-6">
            <img src={logo} alt="" className="w-10 h-10 rounded-md border border-brand-border object-cover" />
            <div>
              <h1 className="font-display font-bold text-lg text-brand-white leading-none">Admin sign in</h1>
              <p className="mt-1.5 font-mono text-[9px] tracking-[0.25em] uppercase text-brand-faint">Accelerate · Restricted</p>
            </div>
          </div>

          {!apiEnabled ? (
            <p role="alert" className="flex items-start gap-2 rounded-md border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              The API backend is not configured for this deployment (VITE_API_URL is unset), so admin login is unavailable. Point the frontend at the Render API and rebuild.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              {error && (
                <p role="alert" className="flex items-start gap-2 rounded-md border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
                </p>
              )}
              <div>
                <label htmlFor="admin-email" className="block font-mono text-[10px] tracking-[0.25em] uppercase text-brand-muted mb-2">Admin email</label>
                <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-md border border-brand-border bg-brand-black px-4 py-3 text-sm text-brand-offwhite placeholder:text-brand-faint focus:border-brand-cyan focus:outline-none" placeholder="admin@rvce.edu.in" />
              </div>
              <div>
                <label htmlFor="admin-password" className="block font-mono text-[10px] tracking-[0.25em] uppercase text-brand-muted mb-2">Password</label>
                <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-md border border-brand-border bg-brand-black px-4 py-3 text-sm text-brand-offwhite placeholder:text-brand-faint focus:border-brand-cyan focus:outline-none" placeholder="••••••••" />
              </div>
              <button type="submit" disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-brand-white text-brand-black text-sm font-semibold hover:bg-brand-cyan transition-colors disabled:opacity-50 cursor-pointer">
                <Lock className="w-4 h-4" /> {busy ? 'Signing in…' : 'Sign in'}
              </button>
              <p className="text-center font-mono text-[9px] tracking-widest uppercase text-brand-faint">
                Sessions expire after 12 hours
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
