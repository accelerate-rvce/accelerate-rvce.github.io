import type { ClubEvent } from '../data/events';
import type { Project } from '../data/projects';
import type { TeamMember } from '../data/team';

/**
 * API client. When VITE_API_URL is unset (static preview), `apiEnabled`
 * is false and the UI falls back to the bundled seed data in src/data/.
 * The admin dashboard always requires a configured API.
 */
const base = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export const API_BASE = base.replace(/\/$/, '');
export const apiEnabled = API_BASE.length > 0;

const TOKEN_KEY = 'accelerate_admin_token';

export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage unavailable */ }
}

export interface ApiError extends Error {
  status?: number;
  fields?: Record<string, string>;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
}

export async function apiRequest<T = unknown>(
  path: string,
  opts: { method?: string; body?: unknown; auth?: boolean; raw?: boolean } = {}
): Promise<T> {
  if (!apiEnabled) {
    throw new Error('API is not configured. Set VITE_API_URL to the backend URL.');
  }
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
  });
  const body = await parseBody(res);
  if (!res.ok) {
    const payload = (body ?? {}) as { error?: { message?: string; fields?: Record<string, string> } };
    const err = new Error(payload?.error?.message ?? `Request failed (${res.status})`) as ApiError;
    err.status = res.status;
    err.fields = payload?.error?.fields;
    throw err;
  }
  if (opts.raw) return body as T;
  const wrapped = body as { data?: T } | null;
  return (wrapped && typeof wrapped === 'object' && 'data' in wrapped ? wrapped.data : body) as T;
}

/* ---------- Normalizers (defensive against JSON-string columns) ---------- */

function asArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === 'string' && v.trim()) {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed.map(String) : [v];
    } catch { return v.split(',').map(s => s.trim()).filter(Boolean); }
  }
  return [];
}

export function normalizeProject(p: Record<string, unknown>): Project {
  return {
    slug: String(p.slug ?? ''),
    title: String(p.title ?? ''),
    description: String(p.description ?? ''),
    longDescription: (p.longDescription as string) || undefined,
    tags: asArray(p.tags),
    contributors: asArray(p.contributors),
    github: String(p.github ?? p.githubUrl ?? ''),
    demo: (p.demo as string) || undefined,
    image: (p.imageUrl as string) || (p.image as string) || undefined,
    featured: Boolean(p.featured)
  };
}

export function normalizeEvent(e: Record<string, unknown>): ClubEvent {
  return {
    id: String(e.id ?? e.slug ?? ''),
    slug: String(e.slug ?? e.id ?? ''),
    year: String(e.year ?? ''),
    date: String(e.date ?? ''),
    title: String(e.title ?? ''),
    type: String(e.type ?? 'Session'),
    description: String(e.description ?? ''),
    longDescription: (e.longDescription as string) || undefined,
    venue: (e.venue as string) || undefined,
    image: (e.imageUrl as string) || (e.image as string) || undefined,
    link: (e.link as string) || undefined,
    registrationUrl: (e.registrationUrl as string) || undefined,
    registrationStatus: ((e.registrationStatus as string) || 'none') as ClubEvent['registrationStatus'],
    featured: Boolean(e.featured),
    status: ((e.status as string) || 'upcoming') as ClubEvent['status']
  };
}

export function normalizeMember(m: Record<string, unknown>): TeamMember {
  return {
    id: typeof m.id === 'number' ? m.id : undefined,
    name: String(m.name ?? ''),
    role: String(m.role ?? ''),
    division: String(m.division ?? 'Core Team'),
    bio: (m.bio as string) || undefined,
    photo: (m.photoUrl as string) || (m.photo as string) || undefined,
    github: (m.github as string) || (m.githubUrl as string) || undefined,
    linkedin: (m.linkedin as string) || (m.linkedinUrl as string) || undefined,
    instagram: (m.instagram as string) || undefined
  };
}

export function absoluteAsset(url?: string): string | undefined {
  if (!url) return undefined;
  if (/^(https?:|data:|\/)/.test(url)) return url.startsWith('/') && apiEnabled ? `${API_BASE}${url}` : url;
  return url;
}

/* ---------- Public endpoints ---------- */

export async function fetchEvents(): Promise<ClubEvent[]> {
  const rows = await apiRequest<Record<string, unknown>[]>('/api/events');
  return rows.map(normalizeEvent);
}
export async function fetchProjects(): Promise<Project[]> {
  const rows = await apiRequest<Record<string, unknown>[]>('/api/projects');
  return rows.map(normalizeProject);
}
export async function fetchMembers(): Promise<TeamMember[]> {
  const rows = await apiRequest<Record<string, unknown>[]>('/api/team');
  return rows.map(normalizeMember);
}
export async function fetchRecruitmentOpen(): Promise<boolean> {
  const data = await apiRequest<{ open: boolean }>('/api/settings/recruitment');
  return Boolean(data?.open);
}

export interface ApplicationPayload {
  name: string;
  email: string;
  usn: string;
  semester: string;
  interests: string[];
  skills: string;
  experience: string;
  motivation: string;
  portfolioUrl?: string;
}

export async function submitApplication(payload: ApplicationPayload) {
  return apiRequest('/api/applications', { method: 'POST', body: payload });
}

export async function submitContact(payload: { name: string; email: string; subject?: string; message: string }) {
  return apiRequest('/api/contact', { method: 'POST', body: payload });
}
