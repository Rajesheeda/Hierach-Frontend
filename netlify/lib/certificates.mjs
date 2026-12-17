// Shared helpers for the certificate functions.
// Storage: Netlify Blobs in production; a local JSON file when HAI_LOCAL_STORE is set (scripts/dev-server.mjs).
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const STORE_NAME = 'certificates';

/* ------------------------------------------------------------------ store */
export async function getCertStore() {
  if (process.env.HAI_LOCAL_STORE) return fileStore(process.env.HAI_LOCAL_STORE);
  const { getStore } = await import('@netlify/blobs');
  return getStore({ name: STORE_NAME, consistency: 'strong' });
}

// Minimal subset of the Netlify Blobs API used here: get / setJSON / delete / list
function fileStore(file) {
  async function readAll() {
    try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return {}; }
  }
  async function writeAll(data) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(data, null, 2));
  }
  return {
    async get(key) { const all = await readAll(); return all[key] ?? null; },
    async setJSON(key, value) { const all = await readAll(); all[key] = value; await writeAll(all); },
    async delete(key) { const all = await readAll(); delete all[key]; await writeAll(all); },
    async list() { const all = await readAll(); return { blobs: Object.keys(all).map((key) => ({ key })) }; }
  };
}

export async function getRecord(store, id) {
  const value = await store.get(id, { type: 'json' });
  return value || null;
}

/* ---------------------------------------------------------------- auth */
export function isAuthorised(req) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (expected.length < 12) return false; // refuse to run with a missing or weak password
  const given = req.headers.get('x-admin-key') || '';
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* -------------------------------------------------------------- IDs */
// Crockford base32 (no I, L, O, U) so IDs are easy to read and type
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
// The year in the ID follows Indian time, matching the issue date printed on the certificate
export function newCertificateId(year = Number(new Intl.DateTimeFormat('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()))) {
  const bytes = randomBytes(8);
  let s = '';
  for (const b of bytes) s += ALPHABET[b & 31];
  return `HAI-${year}-${s}`; // 32^8 ≈ 1.1 trillion combinations: not guessable
}
export const ID_PATTERN = /^HAI-\d{4}-[0-9A-HJKMNP-TV-Z]{8}$/;
// Accepts sloppy input ("hai 2026 7q4kx9ab", O typed for 0, etc.) and returns the canonical form
export function normaliseId(raw) {
  const s = String(raw || '').trim().toUpperCase().replace(/[\s_–—]+/g, '-');
  const m = /^HAI-?(\d{4})-?([0-9A-Z]{8})$/.exec(s);
  if (!m) return s.slice(0, 40);
  const suffix = m[2].replace(/O/g, '0').replace(/[IL]/g, '1');
  return `HAI-${m[1]}-${suffix}`;
}

/* ---------------------------------------------------------- validation */
const TYPES = ['internship', 'training'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function clean(v, max) {
  return String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function validateInput(body) {
  const errors = [];
  const rec = {
    type: TYPES.includes(body.type) ? body.type : 'internship',
    name: clean(body.name, 80),
    email: clean(body.email, 120),
    role: clean(body.role, 100),
    startDate: clean(body.startDate, 10),
    endDate: clean(body.endDate, 10),
    skills: clean(body.skills, 220),
    grade: clean(body.grade, 40),
    signatoryName: clean(body.signatoryName, 60),
    signatoryTitle: clean(body.signatoryTitle, 60) || 'Founder, HierachAI'
  };
  if (rec.name.length < 2) errors.push('Name is required.');
  if (!rec.role) errors.push('Role / programme is required.');
  if (!DATE.test(rec.startDate)) errors.push('Start date is required.');
  if (!DATE.test(rec.endDate)) errors.push('End date is required.');
  if (DATE.test(rec.startDate) && DATE.test(rec.endDate) && rec.endDate < rec.startDate) errors.push('End date is before start date.');
  if (rec.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec.email)) errors.push('Email looks invalid.');
  return { rec, errors };
}

// Only these fields are ever shown on the public verification page
export function publicView(rec) {
  return {
    id: rec.id,
    type: rec.type,
    name: rec.name,
    role: rec.role,
    startDate: rec.startDate,
    endDate: rec.endDate,
    skills: rec.skills || '',
    grade: rec.grade || '',
    issuedAt: rec.issuedAt,
    status: rec.status,
    revokedAt: rec.revokedAt || null
  };
}

/* ------------------------------------------------------------ responses */
export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extraHeaders }
  });
}
