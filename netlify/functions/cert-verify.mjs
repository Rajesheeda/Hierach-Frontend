// Public: GET /api/verify?id=HAI-2026-XXXXXXXX  → { found, certificate }
import { getCertStore, getRecord, publicView, normaliseId, ID_PATTERN, json } from '../lib/certificates.mjs';

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
  const id = normaliseId(new URL(req.url).searchParams.get('id'));
  if (!ID_PATTERN.test(id)) return json({ found: false, id }, 200);

  try {
    const store = await getCertStore();
    const rec = await getRecord(store, id);
    if (!rec) return json({ found: false, id });
    return json({ found: true, certificate: publicView(rec) });
  } catch (err) {
    console.error('verify failed', err);
    return json({ error: 'Verification service unavailable. Please try again shortly.' }, 503);
  }
};

export const config = { path: '/api/verify' };
