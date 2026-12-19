import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { mkdirSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { db, getSetting, setSetting } from './db.js';
import { seedIfEmpty } from './seed.js';
import { hashPassword, verifyPassword, signToken, requireAuth, loginRateLimit } from './auth.js';

const here = dirname(fileURLToPath(import.meta.url));
const uploadsDir = join(here, 'uploads');
mkdirSync(uploadsDir, { recursive: true });

const app = express();
app.disable('x-powered-by');

/* ---------------- Middleware ---------------- */

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',').map(s => s.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origin not allowed by CORS'));
  }
}));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '256kb' }));
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

/* ---------------- Helpers ---------------- */

const ok = (res, data, status = 200) => res.status(status).json({ data });
const fail = (res, status, message, fields) =>
  res.status(status).json({ error: { message, ...(fields ? { fields } : {}) } });

function slugify(text) {
  return String(text).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
}

function uniqueSlug(table, title, excludeId = null) {
  const base = slugify(title);
  let slug = base, n = 2;
  while (true) {
    const row = db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(slug);
    if (!row || row.id === excludeId) return slug;
    slug = `${base}-${n++}`;
  }
}

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isUrl = (v) => { try { new URL(v); return true; } catch { return false; } };

function strField(errors, body, field, { required = false, min = 0, max = 5000, label } = {}) {
  const v = body[field];
  const name = label || field;
  if (v === undefined || v === null || v === '') {
    if (required) errors[field] = `${name} is required.`;
    return '';
  }
  if (typeof v !== 'string') { errors[field] = `${name} must be text.`; return ''; }
  const trimmed = v.trim();
  if (required && trimmed.length < Math.max(min, 1)) errors[field] = `${name} is too short.`;
  if (trimmed.length > max) errors[field] = `${name} is too long.`;
  return trimmed;
}

function urlField(errors, body, field, label) {
  const v = strField(errors, body, field, { max: 2000, label });
  if (v && !v.startsWith('/') && !isUrl(v)) errors[field] = `${label || field} must be a valid URL.`;
  return v;
}

function strArray(value) {
  if (Array.isArray(value)) return value.map(String).map(s => s.trim()).filter(Boolean).slice(0, 30);
  if (typeof value === 'string') return value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 30);
  return [];
}

function toBool(v) { return v === true || v === 1 || v === '1' || v === 'true'; }

const parseJson = (v, fallback = []) => { try { const p = JSON.parse(v || ''); return Array.isArray(p) ? p : fallback; } catch { return fallback; } };

/* ---------------- Row mappers ---------------- */

const mapEvent = (r) => ({
  id: r.id, slug: r.slug, title: r.title, type: r.type, date: r.date_text, year: r.year,
  venue: r.venue || '', description: r.description, longDescription: r.long_description || '',
  imageUrl: r.image_url || '', link: r.link || '', registrationUrl: r.registration_url || '',
  registrationStatus: r.registration_status, status: r.status, featured: Boolean(r.featured)
});

const mapMember = (r) => ({
  id: r.id, name: r.name, role: r.role, division: r.division, bio: r.bio || '',
  photoUrl: r.photo_url || '', github: r.github || '', linkedin: r.linkedin || '', instagram: r.instagram || ''
});

const mapProject = (r) => ({
  id: r.id, slug: r.slug, title: r.title, description: r.description, longDescription: r.long_description || '',
  tags: parseJson(r.tags), contributors: parseJson(r.contributors),
  githubUrl: r.github_url || '', demoUrl: r.demo_url || '', imageUrl: r.image_url || '', featured: Boolean(r.featured)
});

const mapApplication = (r) => ({
  id: r.id, name: r.name, email: r.email, usn: r.usn, semester: r.semester,
  interests: parseJson(r.interests), skills: r.skills, experience: r.experience || '',
  motivation: r.motivation, portfolioUrl: r.portfolio_url || '', status: r.status, createdAt: r.created_at
});

/* ---------------- Public routes ---------------- */

app.get('/api/health', (req, res) => ok(res, { status: 'ok', time: new Date().toISOString() }));

app.get('/api/events', (req, res) => {
  let rows = db.prepare('SELECT * FROM events ORDER BY sort_order ASC, id DESC').all();
  if (req.query.status) rows = rows.filter(r => r.status === req.query.status);
  ok(res, rows.map(mapEvent));
});

app.get('/api/events/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM events WHERE slug = ?').get(req.params.slug);
  if (!row) return fail(res, 404, 'Event not found.');
  ok(res, mapEvent(row));
});

app.get('/api/projects', (req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC').all();
  ok(res, rows.map(mapProject));
});

app.get('/api/projects/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM projects WHERE slug = ?').get(req.params.slug);
  if (!row) return fail(res, 404, 'Project not found.');
  ok(res, mapProject(row));
});

app.get('/api/team', (req, res) => {
  const rows = db.prepare('SELECT * FROM members ORDER BY sort_order ASC, id ASC').all();
  ok(res, rows.map(mapMember));
});

app.get('/api/settings/recruitment', (req, res) => {
  ok(res, { open: getSetting('recruitment_open', '0') === '1' });
});

/* Recruitment application */
const APPLICATION_STATUSES = ['submitted', 'reviewing', 'shortlisted', 'accepted', 'rejected'];

app.post('/api/applications', (req, res) => {
  if (getSetting('recruitment_open', '0') !== '1') {
    return fail(res, 403, 'Applications are currently closed.');
  }
  const b = req.body || {};
  const errors = {};
  const name = strField(errors, b, 'name', { required: true, min: 2, max: 120, label: 'Name' });
  const email = strField(errors, b, 'email', { required: true, max: 254, label: 'Email' });
  if (email && !isEmail(email)) errors.email = 'Enter a valid email address.';
  const usn = strField(errors, b, 'usn', { required: true, max: 30, label: 'USN' });
  const semester = strField(errors, b, 'semester', { required: true, max: 10, label: 'Semester' });
  if (semester && !['1', '2', '3', '4', '5', '6', '7', '8'].includes(semester)) errors.semester = 'Semester must be 1–8.';
  const interestsRaw = strArray(b.interests);
  if (interestsRaw.length === 0) errors.interests = 'Select at least one area of interest.';
  const skills = strField(errors, b, 'skills', { required: true, min: 3, max: 1000, label: 'Skills' });
  const experience = strField(errors, b, 'experience', { max: 3000, label: 'Experience' });
  const motivation = strField(errors, b, 'motivation', { required: true, min: 20, max: 4000, label: 'Motivation' });
  const portfolioUrl = urlField(errors, b, 'portfolioUrl', 'Portfolio link');

  if (Object.keys(errors).length) return fail(res, 422, 'Please fix the highlighted fields.', errors);

  const existing = db.prepare('SELECT id FROM applications WHERE email = ? COLLATE NOCASE AND usn = ? COLLATE NOCASE').get(email, usn);
  if (existing) return fail(res, 409, 'An application with this email and USN already exists.');

  const info = db.prepare(`INSERT INTO applications (name,email,usn,semester,interests,skills,experience,motivation,portfolio_url)
    VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(name, email, usn, semester, JSON.stringify(interestsRaw), skills, experience, motivation, portfolioUrl);
  ok(res, { id: info.lastInsertRowid }, 201);
});

/* Contact */
app.post('/api/contact', (req, res) => {
  const b = req.body || {};
  const errors = {};
  const name = strField(errors, b, 'name', { required: true, min: 2, max: 120, label: 'Name' });
  const email = strField(errors, b, 'email', { required: true, max: 254, label: 'Email' });
  if (email && !isEmail(email)) errors.email = 'Enter a valid email address.';
  const subject = strField(errors, b, 'subject', { max: 200, label: 'Subject' });
  const message = strField(errors, b, 'message', { required: true, min: 10, max: 5000, label: 'Message' });
  if (Object.keys(errors).length) return fail(res, 422, 'Please fix the highlighted fields.', errors);
  const info = db.prepare('INSERT INTO contact_messages (name,email,subject,message) VALUES (?,?,?,?)')
    .run(name, email, subject, message);
  ok(res, { id: info.lastInsertRowid }, 201);
});

/* ---------------- Auth ---------------- */

app.post('/api/auth/login', loginRateLimit, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return fail(res, 422, 'Email and password are required.');
  const admin = db.prepare('SELECT * FROM admins WHERE email = ? COLLATE NOCASE').get(String(email).trim());
  if (!admin || !(await verifyPassword(String(password), admin.password_hash))) {
    return fail(res, 401, 'Invalid email or password.');
  }
  const token = signToken({ sub: admin.id, email: admin.email });
  ok(res, { token, admin: { id: admin.id, email: admin.email } });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  ok(res, { id: req.admin.sub, email: req.admin.email });
});

app.post('/api/auth/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Current password is required.';
  if (!newPassword || String(newPassword).length < 8) errors.newPassword = 'New password must be at least 8 characters.';
  if (Object.keys(errors).length) return fail(res, 422, 'Please fix the highlighted fields.', errors);
  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.sub);
  if (!admin || !(await verifyPassword(String(currentPassword), admin.password_hash))) {
    return fail(res, 401, 'Current password is incorrect.');
  }
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(await hashPassword(String(newPassword)), admin.id);
  ok(res, { changed: true });
});

/* ---------------- Admin: uploads ---------------- */

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${randomUUID()}${extname(file.originalname).toLowerCase() || '.jpg'}`)
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image uploads are allowed.'));
  }
});

app.post('/api/uploads', requireAuth, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) return fail(res, 400, err.message || 'Upload failed.');
    if (!req.file) return fail(res, 400, 'No image file was provided.');
    ok(res, { url: `/uploads/${req.file.filename}` }, 201);
  });
});

/* ---------------- Admin: CRUD factory ---------------- */

function crud({ table, map, validate, triggerUpdate = true }) {
  const router = express.Router();

  router.post('/', requireAuth, (req, res) => {
    const { errors, values } = validate(req.body || {});
    if (Object.keys(errors).length) return fail(res, 422, 'Please fix the highlighted fields.', errors);
    const cols = Object.keys(values);
    const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(c => '@' + c).join(',')})`;
    const info = db.prepare(sql).run(values);
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(info.lastInsertRowid);
    ok(res, map(row), 201);
  });

  router.put('/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
    if (!existing) return fail(res, 404, 'Record not found.');
    const { errors, values } = validate(req.body || {}, existing);
    if (Object.keys(errors).length) return fail(res, 422, 'Please fix the highlighted fields.', errors);
    const cols = Object.keys(values);
    const sets = cols.map(c => `${c} = @${c}`).join(', ');
    const stamp = triggerUpdate && db.prepare(`PRAGMA table_info(${table})`).all().some(c => c.name === 'updated_at')
      ? ", updated_at = datetime('now')" : '';
    db.prepare(`UPDATE ${table} SET ${sets}${stamp} WHERE id = @id`).run({ ...values, id });
    ok(res, map(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id)));
  });

  router.delete('/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
    if (info.changes === 0) return fail(res, 404, 'Record not found.');
    ok(res, { deleted: true });
  });

  return router;
}

app.use('/api/admin/events', crud({
  table: 'events', map: mapEvent,
  validate(body, existing) {
    const errors = {};
    const title = strField(errors, body, 'title', { required: true, max: 200, label: 'Title' });
    const values = {
      title,
      slug: existing && !body.slug ? existing.slug : uniqueSlug('events', title || 'event', existing?.id),
      type: strField(errors, body, 'type', { max: 60, label: 'Type' }) || 'Session',
      date_text: strField(errors, body, 'date_text', { max: 120, label: 'Date' }),
      year: strField(errors, body, 'year', { max: 10, label: 'Year' }),
      venue: strField(errors, body, 'venue', { max: 300, label: 'Venue' }),
      description: strField(errors, body, 'description', { required: true, max: 5000, label: 'Description' }),
      long_description: strField(errors, body, 'long_description', { max: 20000, label: 'Long description' }),
      image_url: urlField(errors, body, 'image_url', 'Image URL'),
      link: urlField(errors, body, 'link', 'Link'),
      registration_url: urlField(errors, body, 'registration_url', 'Registration URL'),
      registration_status: ['open', 'closed', 'none'].includes(body.registration_status) ? body.registration_status : 'none',
      status: body.status === 'completed' ? 'completed' : 'upcoming',
      featured: toBool(body.featured) ? 1 : 0,
      sort_order: Number.isFinite(Number(body.sort_order)) ? Math.trunc(Number(body.sort_order)) : 0
    };
    if (!values.year) values.year = (values.date_text.match(/\d{4}/) || [''])[0];
    return { errors, values };
  }
}));

app.use('/api/admin/members', crud({
  table: 'members', map: mapMember, triggerUpdate: false,
  validate(body) {
    const errors = {};
    const values = {
      name: strField(errors, body, 'name', { required: true, max: 160, label: 'Name' }),
      role: strField(errors, body, 'role', { required: true, max: 160, label: 'Role' }),
      division: strField(errors, body, 'division', { max: 120, label: 'Division' }) || 'Core Team',
      bio: strField(errors, body, 'bio', { max: 1000, label: 'Bio' }),
      photo_url: urlField(errors, body, 'photo_url', 'Photo URL'),
      github: urlField(errors, body, 'github', 'GitHub URL'),
      linkedin: urlField(errors, body, 'linkedin', 'LinkedIn URL'),
      instagram: urlField(errors, body, 'instagram', 'Instagram URL'),
      sort_order: Number.isFinite(Number(body.sort_order)) ? Math.trunc(Number(body.sort_order)) : 0
    };
    return { errors, values };
  }
}));

app.use('/api/admin/projects', crud({
  table: 'projects', map: mapProject,
  validate(body, existing) {
    const errors = {};
    const title = strField(errors, body, 'title', { required: true, max: 200, label: 'Title' });
    const values = {
      title,
      slug: existing && !body.slug ? existing.slug : uniqueSlug('projects', title || 'project', existing?.id),
      description: strField(errors, body, 'description', { required: true, max: 5000, label: 'Description' }),
      long_description: strField(errors, body, 'long_description', { max: 20000, label: 'Long description' }),
      tags: JSON.stringify(strArray(body.tags)),
      contributors: JSON.stringify(strArray(body.contributors)),
      github_url: urlField(errors, body, 'github_url', 'GitHub URL'),
      demo_url: urlField(errors, body, 'demo_url', 'Demo URL'),
      image_url: urlField(errors, body, 'image_url', 'Image URL'),
      featured: toBool(body.featured) ? 1 : 0,
      sort_order: Number.isFinite(Number(body.sort_order)) ? Math.trunc(Number(body.sort_order)) : 0
    };
    return { errors, values };
  }
}));

/* ---------------- Admin: applications / messages / settings / stats ---------------- */

app.get('/api/admin/applications', requireAuth, (req, res) => {
  let rows = db.prepare('SELECT * FROM applications ORDER BY created_at DESC').all();
  if (req.query.status) rows = rows.filter(r => r.status === req.query.status);
  ok(res, rows.map(mapApplication));
});

app.patch('/api/admin/applications/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!APPLICATION_STATUSES.includes(status)) return fail(res, 422, `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`);
  const info = db.prepare('UPDATE applications SET status = ? WHERE id = ?').run(status, id);
  if (info.changes === 0) return fail(res, 404, 'Application not found.');
  ok(res, mapApplication(db.prepare('SELECT * FROM applications WHERE id = ?').get(id)));
});

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

app.get('/api/admin/applications/export.csv', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM applications ORDER BY created_at DESC').all();
  const header = ['id', 'name', 'email', 'usn', 'semester', 'interests', 'skills', 'experience', 'motivation', 'portfolio_url', 'status', 'created_at'];
  const lines = [header.join(',')];
  for (const r of rows) {
    lines.push([r.id, r.name, r.email, r.usn, r.semester, parseJson(r.interests).join('; '), r.skills, r.experience, r.motivation, r.portfolio_url, r.status, r.created_at].map(csvCell).join(','));
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="accelerate-applications.csv"');
  res.send(lines.join('\n'));
});

app.get('/api/admin/contact', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  ok(res, rows);
});

app.put('/api/admin/settings', requireAuth, (req, res) => {
  if (typeof req.body?.recruitmentOpen !== 'boolean') {
    return fail(res, 422, 'recruitmentOpen (boolean) is required.');
  }
  setSetting('recruitment_open', req.body.recruitmentOpen ? '1' : '0');
  ok(res, { open: req.body.recruitmentOpen });
});

app.get('/api/admin/stats', requireAuth, (req, res) => {
  const count = (t) => db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c;
  ok(res, {
    events: count('events'),
    upcomingEvents: db.prepare("SELECT COUNT(*) AS c FROM events WHERE status='upcoming'").get().c,
    members: count('members'),
    projects: count('projects'),
    applications: count('applications'),
    newApplications: db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status='submitted'").get().c,
    contactMessages: count('contact_messages'),
    recruitmentOpen: getSetting('recruitment_open', '0') === '1',
    recentApplications: db.prepare('SELECT * FROM applications ORDER BY created_at DESC LIMIT 5').all().map(mapApplication)
  });
});

/* ---------------- Fallbacks ---------------- */

app.use('/api', (req, res) => fail(res, 404, 'API route not found.'));

app.use((err, req, res, _next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Invalid JSON body.');
  console.error(err);
  fail(res, 500, 'Internal server error.');
});

/* ---------------- Boot ---------------- */

const PORT = process.env.PORT || 4000;

seedIfEmpty()
  .then(() => {
    app.listen(PORT, () => console.log(`[api] Accelerate API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('[api] failed to seed/boot:', err);
    process.exit(1);
  });
