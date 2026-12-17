// Admin only (header x-admin-key must equal the ADMIN_PASSWORD env var).
//   GET    /api/admin/certificates            → list all certificates
//   POST   /api/admin/certificates            → issue a new certificate  { name, role, startDate, endDate, ... }
//   PATCH  /api/admin/certificates            → { id, action: "revoke" | "restore", reason? }
//   DELETE /api/admin/certificates?id=...     → permanently remove (for test certificates)
import {
  getCertStore, getRecord, isAuthorised, sleep, newCertificateId, normaliseId, ID_PATTERN,
  validateInput, json
} from '../lib/certificates.mjs';

export default async (req) => {
  if (!isAuthorised(req)) {
    await sleep(900); // slow down password guessing
    const configured = (process.env.ADMIN_PASSWORD || '').length >= 12;
    return json({ error: configured ? 'Wrong password.' : 'ADMIN_PASSWORD is not set (min 12 characters) in the Netlify environment.' }, 401);
  }

  let store;
  try { store = await getCertStore(); } catch (err) {
    console.error('store unavailable', err);
    return json({ error: 'Storage unavailable.' }, 503);
  }

  try {
    if (req.method === 'GET') {
      const { blobs } = await store.list();
      const records = (await Promise.all(blobs.map((b) => getRecord(store, b.key)))).filter(Boolean);
      records.sort((a, b) => String(b.issuedAt).localeCompare(String(a.issuedAt)));
      return json({ certificates: records });
    }

    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      const { rec, errors } = validateInput(body);
      if (errors.length) return json({ error: errors.join(' ') }, 400);

      let id;
      for (let i = 0; i < 5; i++) { // practically never collides; check anyway
        id = newCertificateId();
        if (!(await getRecord(store, id))) break;
      }
      const record = { id, ...rec, status: 'valid', issuedAt: new Date().toISOString() };
      await store.setJSON(id, record);
      return json({ certificate: record }, 201);
    }

    if (req.method === 'PATCH') {
      const body = await req.json().catch(() => ({}));
      const id = normaliseId(body.id);
      if (!ID_PATTERN.test(id)) return json({ error: 'Invalid ID.' }, 400);
      const rec = await getRecord(store, id);
      if (!rec) return json({ error: 'Not found.' }, 404);
      if (body.action === 'revoke') {
        rec.status = 'revoked';
        rec.revokedAt = new Date().toISOString();
        rec.revokeReason = String(body.reason || '').slice(0, 200);
      } else if (body.action === 'restore') {
        rec.status = 'valid';
        delete rec.revokedAt;
        delete rec.revokeReason;
      } else {
        return json({ error: 'Unknown action.' }, 400);
      }
      await store.setJSON(id, rec);
      return json({ certificate: rec });
    }

    if (req.method === 'DELETE') {
      const id = normaliseId(new URL(req.url).searchParams.get('id'));
      if (!ID_PATTERN.test(id)) return json({ error: 'Invalid ID.' }, 400);
      await store.delete(id);
      return json({ deleted: id });
    }

    return json({ error: 'Method not allowed' }, 405);
  } catch (err) {
    console.error('admin request failed', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
};

export const config = { path: '/api/admin/certificates' };
