import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle, CalendarDays, CheckCircle2, Download, ExternalLink, LayoutDashboard,
  LogOut, Mail, Plus, Projector, Users, FileText, Settings as SettingsIcon, Trash2, Pencil, X, Upload
} from 'lucide-react';
import { API_BASE, apiEnabled, apiRequest, setToken } from '../../lib/api';
import logo from '../../assets/logo.jpg';

/* ============================================================
   Types + field configs (payload keys match the backend API)
   ============================================================ */

type Row = Record<string, unknown>;

interface FieldDef {
  key: string;          // payload key sent to the API
  rowKey?: string;      // key on the API response row (defaults to key)
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'checkbox' | 'tags' | 'number' | 'image';
  options?: string[];
  placeholder?: string;
  rows?: number;
}

interface EntityDef {
  id: string;
  label: string;
  path: string;                       // /api/admin/<path>
  listPath: string;                   // public list endpoint (raw API shape)
  titleKey: string;
  metaKeys: string[];
  fields: FieldDef[];
}

const EVENT_TYPES = ['Hackathon', 'Workshop', 'Bootcamp', 'Session', 'Competition'];

const ENTITIES: EntityDef[] = [
  {
    id: 'events', label: 'Events', path: 'events', listPath: '/api/events', titleKey: 'title', metaKeys: ['date', 'type', 'status'],
    fields: [
      { key: 'title', label: 'Title *' },
      { key: 'type', label: 'Type', type: 'select', options: EVENT_TYPES },
      { key: 'date_text', rowKey: 'date', label: 'Date (display text)', placeholder: 'March 14-15, 2026' },
      { key: 'year', label: 'Year', placeholder: '2026' },
      { key: 'venue', label: 'Venue', placeholder: 'RVCE Campus, Bengaluru' },
      { key: 'status', label: 'Status', type: 'select', options: ['upcoming', 'completed'] },
      { key: 'registration_status', rowKey: 'registrationStatus', label: 'Registration', type: 'select', options: ['none', 'open', 'closed'] },
      { key: 'registration_url', rowKey: 'registrationUrl', label: 'Registration URL' },
      { key: 'link', label: 'Recap / external link' },
      { key: 'image_url', rowKey: 'imageUrl', label: 'Cover image', type: 'image' },
      { key: 'featured', rowKey: 'featured', label: 'Featured event', type: 'checkbox' },
      { key: 'description', label: 'Short description *', type: 'textarea', rows: 3 },
      { key: 'long_description', rowKey: 'longDescription', label: 'Long description', type: 'textarea', rows: 6 },
      { key: 'sort_order', rowKey: 'sort_order', label: 'Sort order', type: 'number' }
    ]
  },
  {
    id: 'members', label: 'Team', path: 'members', listPath: '/api/team', titleKey: 'name', metaKeys: ['role', 'division'],
    fields: [
      { key: 'name', label: 'Name *' },
      { key: 'role', label: 'Role *', placeholder: 'Dev Head' },
      { key: 'division', label: 'Division', placeholder: 'Core Team' },
      { key: 'bio', label: 'Bio', type: 'textarea', rows: 3 },
      { key: 'photo_url', rowKey: 'photoUrl', label: 'Photo', type: 'image' },
      { key: 'github', label: 'GitHub URL' },
      { key: 'linkedin', label: 'LinkedIn URL' },
      { key: 'instagram', label: 'Instagram URL' },
      { key: 'sort_order', rowKey: 'sort_order', label: 'Sort order', type: 'number' }
    ]
  },
  {
    id: 'projects', label: 'Projects', path: 'projects', listPath: '/api/projects', titleKey: 'title', metaKeys: ['tags'],
    fields: [
      { key: 'title', label: 'Title *' },
      { key: 'description', label: 'Short description *', type: 'textarea', rows: 3 },
      { key: 'long_description', rowKey: 'longDescription', label: 'Long description', type: 'textarea', rows: 6 },
      { key: 'tags', label: 'Technologies (comma-separated)', type: 'tags', placeholder: 'React, TypeScript, Vite' },
      { key: 'contributors', label: 'Contributors (comma-separated)', type: 'tags', placeholder: 'Name One, Name Two' },
      { key: 'github_url', rowKey: 'githubUrl', label: 'GitHub URL' },
      { key: 'demo_url', rowKey: 'demoUrl', label: 'Live demo URL' },
      { key: 'image_url', rowKey: 'imageUrl', label: 'Screenshot / cover', type: 'image' },
      { key: 'featured', rowKey: 'featured', label: 'Featured project', type: 'checkbox' },
      { key: 'sort_order', rowKey: 'sort_order', label: 'Sort order', type: 'number' }
    ]
  }
];

type TabId = 'overview' | 'events' | 'members' | 'projects' | 'applications' | 'messages' | 'settings';

const inputCls = 'w-full rounded-md border border-brand-border bg-brand-black px-3.5 py-2.5 text-sm text-brand-offwhite placeholder:text-brand-faint focus:border-brand-cyan focus:outline-none transition-colors';
const labelCls = 'block font-mono text-[9px] tracking-[0.25em] uppercase text-brand-muted mb-1.5';

/* ============================================================
   Entity CRUD section
   ============================================================ */

function EntitySection({ def, notify }: { def: EntityDef; notify: (msg: string, ok?: boolean) => void }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string | boolean | string[]>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiRequest<Row[]>(def.listPath, { auth: true });
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Failed to load.', false);
    } finally { setLoading(false); }
  }, [def.listPath, notify]);

  useEffect(() => { load(); }, [load]);

  const blankValues = useCallback(() => {
    const v: Record<string, string | boolean | string[]> = {};
    def.fields.forEach(f => { v[f.key] = f.type === 'checkbox' ? false : f.type === 'tags' ? [] : ''; });
    return v;
  }, [def.fields]);

  const openCreate = () => { setEditingId(null); setValues(blankValues()); setFieldErrors({}); setFormOpen(true); };

  const openEdit = (row: Row) => {
    const v: Record<string, string | boolean | string[]> = {};
    def.fields.forEach(f => {
      const raw = row[f.rowKey ?? f.key];
      if (f.type === 'checkbox') v[f.key] = raw === true || raw === 1 || raw === '1';
      else if (f.type === 'tags') v[f.key] = Array.isArray(raw) ? raw.map(String) : [];
      else if (f.type === 'number') v[f.key] = raw === undefined || raw === null ? '' : String(raw);
      else v[f.key] = raw === undefined || raw === null ? '' : String(raw);
    });
    setEditingId(Number(row.id));
    setValues(v);
    setFieldErrors({});
    setFormOpen(true);
  };

  const setVal = (key: string, val: string | boolean | string[]) =>
    setValues(prev => ({ ...prev, [key]: val }));

  const handleUpload = async (fieldKey: string, file: File | null) => {
    if (!file) return;
    setUploading(fieldKey);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${API_BASE}/api/uploads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('accelerate_admin_token') ?? ''}` },
        body: fd
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? 'Upload failed.');
      setVal(fieldKey, body.data.url as string);
      notify('Image uploaded.');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Upload failed.', false);
    } finally { setUploading(null); }
  };

  const save = async () => {
    const payload: Record<string, unknown> = {};
    def.fields.forEach(f => {
      const v = values[f.key];
      if (f.type === 'checkbox') payload[f.key] = v === true ? 1 : 0;
      else if (f.type === 'tags') payload[f.key] = Array.isArray(v) ? v : [];
      else if (f.type === 'number') payload[f.key] = v === '' || v === undefined ? 0 : Number(v);
      else payload[f.key] = String(v ?? '');
    });
    setSaving(true);
    setFieldErrors({});
    try {
      if (editingId) await apiRequest(`/api/admin/${def.path}/${editingId}`, { method: 'PUT', body: payload, auth: true });
      else await apiRequest(`/api/admin/${def.path}`, { method: 'POST', body: payload, auth: true });
      notify(editingId ? 'Record updated.' : 'Record created.');
      setFormOpen(false);
      await load();
    } catch (e) {
      const err = e as { message?: string; fields?: Record<string, string> };
      if (err.fields) setFieldErrors(err.fields);
      notify(err.message ?? 'Save failed.', false);
    } finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    try {
      await apiRequest(`/api/admin/${def.path}/${id}`, { method: 'DELETE', auth: true });
      notify('Deleted.');
      setConfirmDeleteId(null);
      await load();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Delete failed.', false);
    }
  };

  const metaText = (row: Row) =>
    def.metaKeys.map(k => {
      const v = row[k];
      if (Array.isArray(v)) return v.join(', ');
      return v === undefined || v === null ? '' : String(v);
    }).filter(Boolean).join(' · ');

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-bold text-xl text-brand-white">
          {def.label} <span className="font-mono text-xs text-brand-faint font-normal">({rows.length})</span>
        </h2>
        <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-brand-white text-brand-black text-xs font-semibold hover:bg-brand-cyan transition-colors cursor-pointer">
          <Plus className="w-4 h-4" /> New {def.label.replace(/s$/, '').toLowerCase()}
        </button>
      </div>

      {formOpen && (
        <div className="rounded-lg border border-brand-border bg-brand-surface p-6 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-brand-white">{editingId ? 'Edit' : 'Create'} {def.label.replace(/s$/, '').toLowerCase()}</h3>
            <button onClick={() => setFormOpen(false)} aria-label="Close form" className="p-1.5 rounded text-brand-muted hover:text-white hover:bg-brand-card cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {def.fields.map(f => (
              <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                {f.type === 'checkbox' ? (
                  <label className="flex items-center gap-2.5 pt-6 cursor-pointer">
                    <input type="checkbox" checked={Boolean(values[f.key])} onChange={e => setVal(f.key, e.target.checked)} className="w-4 h-4 accent-[#22B6F4]" />
                    <span className="text-sm text-brand-offwhite">{f.label}</span>
                  </label>
                ) : (
                  <>
                    <label htmlFor={`field-${f.key}`} className={labelCls}>{f.label}</label>
                    {f.type === 'textarea' && (
                      <textarea id={`field-${f.key}`} rows={f.rows ?? 3} value={String(values[f.key] ?? '')} placeholder={f.placeholder}
                        onChange={e => setVal(f.key, e.target.value)} className={inputCls} />
                    )}
                    {f.type === 'select' && (
                      <select id={`field-${f.key}`} value={String(values[f.key] ?? '')} onChange={e => setVal(f.key, e.target.value)} className={inputCls}>
                        {(f.options ?? []).map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    )}
                    {f.type === 'tags' && (
                      <input id={`field-${f.key}`} value={Array.isArray(values[f.key]) ? (values[f.key] as string[]).join(', ') : ''} placeholder={f.placeholder}
                        onChange={e => setVal(f.key, e.target.value.split(',').map(s => s.trim()))} className={inputCls} />
                    )}
                    {(f.type === 'text' || !f.type) && (
                      <input id={`field-${f.key}`} type="text" value={String(values[f.key] ?? '')} placeholder={f.placeholder}
                        onChange={e => setVal(f.key, e.target.value)} className={inputCls} />
                    )}
                    {f.type === 'number' && (
                      <input id={`field-${f.key}`} type="number" value={String(values[f.key] ?? '')}
                        onChange={e => setVal(f.key, e.target.value)} className={inputCls} />
                    )}
                    {f.type === 'image' && (
                      <div className="space-y-2">
                        <input id={`field-${f.key}`} type="text" value={String(values[f.key] ?? '')} placeholder="Image URL or upload below"
                          onChange={e => setVal(f.key, e.target.value)} className={inputCls} />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-brand-border text-[11px] font-mono uppercase tracking-wider text-brand-muted hover:border-brand-cyan hover:text-white transition-colors cursor-pointer">
                          <Upload className="w-3.5 h-3.5" /> {uploading === f.key ? 'Uploading…' : 'Upload image'}
                          <input type="file" accept="image/*" className="sr-only" disabled={uploading === f.key}
                            onChange={e => handleUpload(f.key, e.target.files?.[0] ?? null)} />
                        </label>
                        {typeof values[f.key] === 'string' && values[f.key] !== '' && (
                          <img src={String(values[f.key]).startsWith('/') ? `${API_BASE}${values[f.key]}` : String(values[f.key])} alt="" className="h-20 rounded border border-brand-border object-cover" />
                        )}
                      </div>
                    )}
                  </>
                )}
                {fieldErrors[f.key] && <p className="mt-1.5 text-xs text-red-300">{fieldErrors[f.key]}</p>}
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-md bg-brand-white text-brand-black text-sm font-semibold hover:bg-brand-cyan transition-colors disabled:opacity-50 cursor-pointer">
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create'}
            </button>
            <button onClick={() => setFormOpen(false)} className="px-5 py-2.5 rounded-md border border-brand-border text-sm text-brand-muted hover:text-white transition-colors cursor-pointer">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-label="Loading">
          {[0, 1, 2].map(i => <div key={i} className="h-16 rounded-lg bg-brand-surface animate-pulse" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-brand-border-strong py-16 text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-brand-muted">Nothing here yet — create the first record.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-brand-border bg-brand-surface divide-y divide-brand-border overflow-hidden">
          {rows.map(row => {
            const id = Number(row.id);
            return (
              <div key={id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4">
                <div className="flex-grow min-w-0">
                  <p className="font-display font-semibold text-brand-white truncate">{String(row[def.titleKey] ?? '')}</p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-wider uppercase text-brand-faint truncate">{metaText(row)}</p>
                </div>
                {confirmDeleteId === id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-red-300">Delete this?</span>
                    <button onClick={() => remove(id)} className="px-3 py-1.5 rounded bg-red-500/90 text-white text-xs font-semibold cursor-pointer">Confirm</button>
                    <button onClick={() => setConfirmDeleteId(null)} className="px-3 py-1.5 rounded border border-brand-border text-xs text-brand-muted cursor-pointer">Cancel</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => openEdit(row)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-brand-border text-xs text-brand-muted hover:text-white hover:border-brand-cyan transition-colors cursor-pointer">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => setConfirmDeleteId(id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-brand-border text-xs text-brand-muted hover:text-red-300 hover:border-red-400/40 transition-colors cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ============================================================
   Applications section
   ============================================================ */

const APP_STATUSES = ['submitted', 'reviewing', 'shortlisted', 'accepted', 'rejected'];

function ApplicationsSection({ notify }: { notify: (m: string, ok?: boolean) => void }) {
  const [apps, setApps] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = useCallback(async () => {
    try {
      const data = await apiRequest<Row[]>('/api/admin/applications', { auth: true });
      setApps(Array.isArray(data) ? data : []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Failed to load applications.', false);
    } finally { setLoading(false); }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => apps.filter(a =>
    (statusFilter === 'all' || a.status === statusFilter) &&
    (!search || `${a.name} ${a.email} ${a.usn}`.toLowerCase().includes(search.toLowerCase()))
  ), [apps, search, statusFilter]);

  const setStatus = async (id: number, status: string) => {
    try {
      await apiRequest(`/api/admin/applications/${id}`, { method: 'PATCH', body: { status }, auth: true });
      setApps(prev => prev.map(a => (a.id === id ? { ...a, status } : a)));
      notify('Application status updated.');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Update failed.', false);
    }
  };

  const exportCsv = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/applications/export.csv`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accelerate_admin_token') ?? ''}` }
      });
      if (!res.ok) throw new Error('Export failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'accelerate-applications.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Export failed.', false);
    }
  };

  if (loading) return <div className="h-40 rounded-lg bg-brand-surface animate-pulse" aria-label="Loading applications" />;

  return (
    <section>
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between mb-6">
        <h2 className="font-display font-bold text-xl text-brand-white">
          Applications <span className="font-mono text-xs text-brand-faint font-normal">({apps.length})</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, USN…"
            className="rounded-md border border-brand-border bg-brand-black px-3.5 py-2.5 text-sm text-brand-offwhite placeholder:text-brand-faint focus:border-brand-cyan focus:outline-none w-56" aria-label="Search applications" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-md border border-brand-border bg-brand-black px-3 py-2.5 text-sm text-brand-offwhite focus:border-brand-cyan focus:outline-none" aria-label="Filter by status">
            <option value="all">All statuses</option>
            {APP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-brand-border text-xs font-semibold text-brand-white hover:border-brand-cyan transition-colors cursor-pointer">
            <Download className="w-4 h-4 text-brand-cyan" /> Export CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-brand-border-strong py-16 text-center">
          <p className="font-mono text-xs tracking-widest uppercase text-brand-muted">No applications match.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(a => (
            <article key={Number(a.id)} className="rounded-lg border border-brand-border bg-brand-surface p-5">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4 justify-between">
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-brand-white">{String(a.name ?? '')}</h3>
                  <p className="mt-1 font-mono text-[11px] text-brand-muted break-all">{String(a.email ?? '')} · {String(a.usn ?? '')} · Semester {String(a.semester ?? '')}</p>
                  {Array.isArray(a.interests) && (a.interests as string[]).length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {(a.interests as string[]).map(i => (
                        <span key={i} className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-brand-black border border-brand-border text-brand-cyan uppercase tracking-wider">{i}</span>
                      ))}
                    </div>
                  )}
                </div>
                <label className="shrink-0">
                  <span className="sr-only">Status for {String(a.name ?? '')}</span>
                  <select value={String(a.status ?? 'submitted')} onChange={e => setStatus(Number(a.id), e.target.value)}
                    className="rounded-md border border-brand-border bg-brand-black px-3 py-2 text-xs text-brand-offwhite focus:border-brand-cyan focus:outline-none cursor-pointer">
                    {APP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                {!!a.skills && <div><dt className="font-mono text-[9px] tracking-[0.25em] uppercase text-brand-faint">Skills</dt><dd className="text-brand-muted mt-0.5">{String(a.skills)}</dd></div>}
                {!!a.experience && <div><dt className="font-mono text-[9px] tracking-[0.25em] uppercase text-brand-faint">Experience</dt><dd className="text-brand-muted mt-0.5 whitespace-pre-line">{String(a.experience)}</dd></div>}
                {!!a.motivation && <div><dt className="font-mono text-[9px] tracking-[0.25em] uppercase text-brand-faint">Why Accelerate</dt><dd className="text-brand-muted mt-0.5 whitespace-pre-line">{String(a.motivation)}</dd></div>}
                {!!a.portfolioUrl && (
                  <div><dt className="font-mono text-[9px] tracking-[0.25em] uppercase text-brand-faint">Portfolio</dt>
                    <dd><a href={String(a.portfolioUrl)} target="_blank" rel="noopener noreferrer" className="text-brand-cyan hover:text-brand-white text-sm break-all inline-flex items-center gap-1">{String(a.portfolioUrl)} <ExternalLink className="w-3 h-3" /></a></dd></div>
                )}
                <p className="font-mono text-[9px] tracking-wider uppercase text-brand-faint pt-1">Submitted {String(a.createdAt ?? '')}</p>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* ============================================================
   Dashboard shell
   ============================================================ */

interface Stats {
  events: number; upcomingEvents: number; members: number; projects: number;
  applications: number; newApplications: number; contactMessages: number;
  recruitmentOpen: boolean; recentApplications: Row[];
}

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'members', label: 'Team', icon: Users },
  { id: 'projects', label: 'Projects', icon: Projector },
  { id: 'applications', label: 'Applications', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: SettingsIcon }
];

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabId>('overview');
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [messages, setMessages] = useState<Row[]>([]);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwBusy, setPwBusy] = useState(false);

  const notify = useCallback((msg: string, okFlag = true) => {
    setToast({ msg, ok: okFlag });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const logout = () => { setToken(null); navigate('/admin/login', { replace: true }); };

  const loadStats = useCallback(async () => {
    try {
      const s = await apiRequest<Stats>('/api/admin/stats', { auth: true });
      setStats(s);
    } catch { /* handled by guard */ }
  }, []);

  const loadMessages = useCallback(async () => {
    try {
      const m = await apiRequest<Row[]>('/api/admin/contact', { auth: true });
      setMessages(Array.isArray(m) ? m : []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    document.title = 'Admin Dashboard — Accelerate RVCE';
    if (!apiEnabled) { navigate('/admin/login', { replace: true }); return; }
    apiRequest('/api/auth/me', { auth: true })
      .then(() => { setAuthed(true); loadStats(); loadMessages(); })
      .catch(() => { setToken(null); navigate('/admin/login', { replace: true }); });
  }, [navigate, loadStats, loadMessages]);

  const toggleRecruitment = async (open: boolean) => {
    try {
      await apiRequest('/api/admin/settings', { method: 'PUT', body: { recruitmentOpen: open }, auth: true });
      setStats(s => (s ? { ...s, recruitmentOpen: open } : s));
      notify(open ? 'Recruitment is now OPEN.' : 'Recruitment closed.');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Update failed.', false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwBusy(true);
    try {
      await apiRequest('/api/auth/change-password', { method: 'POST', body: { currentPassword: pw.current, newPassword: pw.next }, auth: true });
      setPw({ current: '', next: '' });
      notify('Password changed.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Password change failed.', false);
    } finally { setPwBusy(false); }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <p className="font-mono text-xs tracking-widest uppercase text-brand-muted animate-pulse">Verifying session…</p>
      </div>
    );
  }

  const statCards = stats ? [
    { label: 'Events', value: stats.events, sub: `${stats.upcomingEvents} upcoming` },
    { label: 'Team members', value: stats.members, sub: 'on the roster' },
    { label: 'Projects', value: stats.projects, sub: 'in the showcase' },
    { label: 'Applications', value: stats.applications, sub: `${stats.newApplications} new` },
    { label: 'Messages', value: stats.contactMessages, sub: 'contact inbox' }
  ] : [];

  return (
    <div className="min-h-screen bg-brand-black">
      <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-black/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logo} alt="" className="w-9 h-9 rounded-md border border-brand-border object-cover" />
            <div className="leading-none">
              <p className="font-display font-bold text-sm text-brand-white">Accelerate Admin</p>
              <p className="mt-1 font-mono text-[8px] tracking-[0.25em] uppercase text-brand-faint">Content dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-brand-border text-xs font-semibold text-brand-white hover:border-brand-cyan transition-colors">
              <ExternalLink className="w-3.5 h-3.5 text-brand-cyan" /> View site
            </Link>
            <button onClick={logout} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-brand-border text-xs font-semibold text-brand-muted hover:text-red-300 hover:border-red-400/40 transition-colors cursor-pointer">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto scrollbar-none pb-3" aria-label="Dashboard sections">
          {TABS.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); if (t.id === 'overview') loadStats(); }}
              className={`inline-flex shrink-0 items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${tab === t.id ? 'bg-brand-white text-brand-black' : 'text-brand-muted hover:text-white hover:bg-brand-surface'}`}>
              <t.icon className="w-3.5 h-3.5" /> {t.label}
              {t.id === 'applications' && stats && stats.newApplications > 0 && (
                <span className="ml-1 rounded-full bg-brand-cyan text-brand-black text-[9px] font-bold px-1.5 py-0.5">{stats.newApplications}</span>
              )}
            </button>
          ))}
        </nav>
      </header>

      {toast && (
        <div role="status" className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-md border px-4 py-3 text-sm shadow-xl ${toast.ok ? 'border-emerald-400/40 bg-emerald-950/90 text-emerald-100' : 'border-red-400/40 bg-red-950/90 text-red-100'}`}>
          {toast.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {toast.msg}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {tab === 'overview' && (
          <section>
            <h2 className="font-display font-bold text-2xl text-brand-white mb-6">Overview</h2>
            {stats ? (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                  {statCards.map(c => (
                    <div key={c.label} className="rounded-lg border border-brand-border bg-brand-surface p-5">
                      <p className="font-display font-bold text-3xl text-brand-white">{c.value}</p>
                      <p className="mt-1.5 font-mono text-[9px] tracking-[0.2em] uppercase text-brand-muted">{c.label}</p>
                      <p className="font-mono text-[9px] tracking-wider uppercase text-brand-faint mt-0.5">{c.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-lg border border-brand-border bg-brand-surface p-6">
                    <h3 className="font-display font-bold text-brand-white">Recruitment</h3>
                    <p className="mt-2 text-sm text-brand-muted leading-relaxed">
                      {stats.recruitmentOpen
                        ? 'Applications are OPEN — the public form accepts submissions.'
                        : 'Applications are CLOSED — the public form shows the closed state.'}
                    </p>
                    <button onClick={() => toggleRecruitment(!stats.recruitmentOpen)}
                      className={`mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold transition-colors cursor-pointer ${stats.recruitmentOpen ? 'border border-red-400/40 text-red-300 hover:bg-red-400/10' : 'bg-emerald-400 text-brand-black hover:bg-emerald-300'}`}>
                      {stats.recruitmentOpen ? 'Close recruitment' : 'Open recruitment'}
                    </button>
                  </div>
                  <div className="rounded-lg border border-brand-border bg-brand-surface p-6">
                    <h3 className="font-display font-bold text-brand-white">Latest applications</h3>
                    {stats.recentApplications.length === 0 ? (
                      <p className="mt-3 text-sm text-brand-muted">No applications yet.</p>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {stats.recentApplications.map(a => (
                          <li key={Number(a.id)} className="flex items-center justify-between gap-3 text-sm border-b border-brand-border pb-3 last:border-0 last:pb-0">
                            <span className="min-w-0">
                              <span className="block font-medium text-brand-offwhite truncate">{String(a.name ?? '')}</span>
                              <span className="block font-mono text-[10px] text-brand-faint truncate">{String(a.email ?? '')}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full border border-brand-border text-brand-cyan">{String(a.status ?? '')}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button onClick={() => setTab('applications')} className="mt-5 font-mono text-[11px] tracking-widest uppercase text-brand-cyan hover:text-white transition-colors cursor-pointer">
                      Review all applications →
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-40 rounded-lg bg-brand-surface animate-pulse" aria-label="Loading stats" />
            )}
          </section>
        )}

        {tab === 'events' && <EntitySection def={ENTITIES[0]} notify={notify} />}
        {tab === 'members' && <EntitySection def={ENTITIES[1]} notify={notify} />}
        {tab === 'projects' && <EntitySection def={ENTITIES[2]} notify={notify} />}
        {tab === 'applications' && <ApplicationsSection notify={notify} />}

        {tab === 'messages' && (
          <section>
            <h2 className="font-display font-bold text-xl text-brand-white mb-6">Contact messages <span className="font-mono text-xs text-brand-faint font-normal">({messages.length})</span></h2>
            {messages.length === 0 ? (
              <div className="rounded-lg border border-dashed border-brand-border-strong py-16 text-center">
                <p className="font-mono text-xs tracking-widest uppercase text-brand-muted">Inbox empty.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map(m => (
                  <article key={Number(m.id)} className="rounded-lg border border-brand-border bg-brand-surface p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display font-semibold text-brand-white">{String(m.subject || '(no subject)')}</h3>
                      <p className="font-mono text-[10px] text-brand-faint uppercase tracking-wider">{String(m.created_at ?? '')}</p>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-brand-cyan">{String(m.name ?? '')} · {String(m.email ?? '')}</p>
                    <p className="mt-3 text-sm text-brand-muted leading-relaxed whitespace-pre-line">{String(m.message ?? '')}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'settings' && (
          <section className="max-w-xl space-y-8">
            <div className="rounded-lg border border-brand-border bg-brand-surface p-6">
              <h3 className="font-display font-bold text-brand-white">Recruitment switch</h3>
              <p className="mt-2 text-sm text-brand-muted">
                Current status: <span className={stats?.recruitmentOpen ? 'text-emerald-300 font-semibold' : 'text-brand-offwhite font-semibold'}>{stats?.recruitmentOpen ? 'OPEN' : 'CLOSED'}</span>
              </p>
              <button onClick={() => stats && toggleRecruitment(!stats.recruitmentOpen)}
                className={`mt-4 inline-flex px-5 py-3 rounded-md text-sm font-semibold transition-colors cursor-pointer ${stats?.recruitmentOpen ? 'border border-red-400/40 text-red-300 hover:bg-red-400/10' : 'bg-emerald-400 text-brand-black hover:bg-emerald-300'}`}>
                {stats?.recruitmentOpen ? 'Close recruitment' : 'Open recruitment'}
              </button>
            </div>
            <form onSubmit={changePassword} className="rounded-lg border border-brand-border bg-brand-surface p-6 space-y-4">
              <h3 className="font-display font-bold text-brand-white">Change password</h3>
              <div>
                <label htmlFor="pw-current" className={labelCls}>Current password</label>
                <input id="pw-current" type="password" autoComplete="current-password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} className={inputCls} required />
              </div>
              <div>
                <label htmlFor="pw-next" className={labelCls}>New password (min. 8 characters)</label>
                <input id="pw-next" type="password" autoComplete="new-password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} className={inputCls} required />
              </div>
              <button type="submit" disabled={pwBusy} className="px-5 py-2.5 rounded-md bg-brand-white text-brand-black text-sm font-semibold hover:bg-brand-cyan transition-colors disabled:opacity-50 cursor-pointer">
                {pwBusy ? 'Changing…' : 'Change password'}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
