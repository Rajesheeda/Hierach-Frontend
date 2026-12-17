// Admin only (header x-admin-key must equal the ADMIN_PASSWORD env var).
//   GET    /api/admin/certificates            → list all certificates
//   POST   /api/admin/certificates            → issue a new certificate  { name, role, startDate, endDate, ... }
//   PATCH  /api/admin/certificates            → { id, action: "revoke" | "restore", reason? }
//   DELETE /api/admin/certificates?id=...     → permanently remove (for test certificates)
import {
  getCertStore, getRecord, isAuthorised, sleep, newCertificateId, normaliseId, ID_PATTERN,
  validateInput, json
} from '../lib/certificates.mjs';

// Explains a misconfigured password without revealing it (null when the setup is fine)
function passwordSetupProblem() {
  const value = process.env.ADMIN_PASSWORD;
  if (value && value.length >= 12) return null;
  if (value) return 'ADMIN_PASSWORD is set in Netlify but is shorter than 12 characters. Use a longer one, then redeploy.';
  const lookalike = Object.keys(process.env).find((k) => k.toUpperCase() === 'ADMIN_PASSWORD' || k.toUpperCase() === 'ADMIN-PASSWORD');
  if (lookalike) return `Netlify has a variable named "${lookalike}". Rename it to ADMIN_PASSWORD (capital letters, underscore), then redeploy.`;
  return 'ADMIN_PASSWORD is not visible to the site functions. In Netlify, check the variable is on this site, its scopes include Functions, and it applies to Production, then redeploy.';
}

export default async (req) => {
  if (!isAuthorised(req)) {
    await sleep(900); // slow down password guessing
    return json({ error: passwordSetupProblem() || 'Wrong password.' }, 401);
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
