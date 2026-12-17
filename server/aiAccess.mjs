/** Authentication and per-process budgets for the same-origin BIMA chat proxy. */
import { envInt } from './config.mjs';

const jwt = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i;
const userId = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function reject(res, status, error, extra = {}) {
  if (!res.destroyed && !res.writableEnded) {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extra,
    });
    res.end(JSON.stringify({ error }));
  }
  return false;
}

export function createAiAccess({ env = process.env, fetchImpl = fetch, now = Date.now } = {}) {
  const key = String(env.VITE_SUPABASE_ANON_KEY || '').trim();
  let endpoint;
  try {
    const origin = new URL(String(env.VITE_SUPABASE_URL || '').trim());
    if (origin.protocol === 'https:' ||
        (origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname))) {
      if (!origin.username && !origin.password) endpoint = new URL('/auth/v1/user', origin);
    }
  } catch { /* invalid config will fail closed */ }

  const registeredMax = envInt(env.BIMA_AI_REQUESTS_PER_MINUTE, 12);
  const guestMax = envInt(env.BIMA_AI_GUEST_REQUESTS_PER_MINUTE, 4);
  const processMax = envInt(env.BIMA_AI_GLOBAL_REQUESTS_PER_MINUTE, 120);
  const guestsMax = envInt(env.BIMA_AI_GLOBAL_GUEST_REQUESTS_PER_MINUTE, 40);
  const userConcurrent = envInt(env.BIMA_AI_MAX_CONCURRENT_PER_USER, 2);
  const processConcurrent = envInt(env.BIMA_AI_MAX_CONCURRENT, 16);
  let windowId = -1;
  let total = 0;
  let guests = 0;
  let active = 0;
  let verifying = 0;
  const startsByUser = new Map();
  const activeByUser = new Map();

  function refreshWindow() {
    const id = Math.floor(now() / 60_000);
    if (id !== windowId) {
      windowId = id;
      total = 0;
      guests = 0;
      startsByUser.clear();
    }
  }

  return async function authorize(req, res) {
    if (req.method !== 'POST') return reject(res, 405, 'Method not allowed.', { allow: 'POST' });
    const header = req.headers.authorization;
    if (typeof header !== 'string' || header.length > 8_192 || !jwt.test(header)) {
      return reject(res, 401, 'Sesi diperlukan untuk menggunakan BIMA AI.');
    }
    if (!endpoint || !key) return reject(res, 503, 'Autentikasi BIMA AI belum dikonfigurasi.');

    const limited = (after) => reject(res, 429, 'Batas penggunaan BIMA AI tercapai. Coba lagi sebentar.', {
      'retry-after': String(after),
    });
    refreshWindow();
    if (total >= processMax) return limited(Math.ceil((60_000 - (now() % 60_000)) / 1_000));
    // Bounds pending auth requests without trusting a caller-controlled forwarding header.
    if (verifying >= processConcurrent || active >= processConcurrent) return limited(5);
    verifying++;
    let user;
    try {
      const response = await fetchImpl(endpoint, {
        headers: { apikey: key, authorization: header },
        redirect: 'error',
        signal: AbortSignal.timeout(5_000),
      });
      if ([400, 401, 403].includes(response.status)) {
        return reject(res, 401, 'Sesi BIMA AI tidak valid. Silakan masuk kembali.');
      }
      if (!response.ok) return reject(res, 503, 'Autentikasi BIMA AI tidak tersedia.');
      user = await response.json();
    } catch {
      return reject(res, 503, 'Autentikasi BIMA AI tidak tersedia.');
    } finally {
      verifying--;
    }
    if (!userId.test(user?.id ?? '')) return reject(res, 401, 'Sesi BIMA AI tidak valid.');
    if (res.destroyed || res.writableEnded) return false;

    refreshWindow();
    const id = user.id.toLowerCase();
    const guest = user.is_anonymous !== false;
    const personal = startsByUser.get(id) || 0;
    const concurrent = activeByUser.get(id) || 0;
    if (total >= processMax || personal >= (guest ? guestMax : registeredMax) ||
        (guest && guests >= guestsMax)) {
      return limited(Math.ceil((60_000 - (now() % 60_000)) / 1_000));
    }
    if (active >= processConcurrent || concurrent >= userConcurrent) return limited(5);

    total++;
    if (guest) guests++;
    startsByUser.set(id, personal + 1);
    active++;
    activeByUser.set(id, concurrent + 1);
    let released = false;
    function release() {
      if (released) return;
      released = true;
      active--;
      const left = (activeByUser.get(id) || 1) - 1;
      if (left === 0) activeByUser.delete(id);
      else activeByUser.set(id, left);
    }
    res.once('finish', release);
    res.once('close', release);
    return true;
  };
}
