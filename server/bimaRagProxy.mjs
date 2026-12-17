/** Server-only BIMA RAG chat relay. Never forwards browser credentials. */
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { envInt, readLimits, resolveBackendOrigin } from './config.mjs';

export async function proxyBimaRag(req, res, body, env = process.env) {
  const backend = resolveBackendOrigin(env);
  if (!backend) {
    res.writeHead(503, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Konfigurasi AI belum lengkap.' }));
    return;
  }
  const { maxTokens } = readLimits(env);
  const headers = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    'x-use-rag': req.headers['x-use-rag'] === 'false' ? 'false' : 'true',
    'x-stream': req.headers['x-stream'] === 'false' ? 'false' : 'true',
    'x-max-tokens': String(Math.min(maxTokens, envInt(req.headers['x-max-tokens'], maxTokens))),
  };
  if (env.BIMA_API_KEY?.trim()) headers['x-api-key'] = env.BIMA_API_KEY.trim();
  const payload = { message: body?.message, history: body?.history };
  const ctl = new AbortController();
  const cancel = () => ctl.abort();
  const timer = setTimeout(cancel, 260_000);
  res.once('close', cancel);
  try {
    if (res.destroyed) return;
    const upstream = await fetch(`${backend}/api/chat`, {
      method: 'POST', headers, body: JSON.stringify(payload), redirect: 'error', signal: ctl.signal,
    });
    const contentType = upstream.headers.get('content-type') || '';
    const mediaType = contentType.split(';')[0].trim().toLowerCase();
    const out = { 'cache-control': 'no-store, no-transform' };
    const retry = upstream.headers.get('retry-after');
    if (retry) out['retry-after'] = retry;
    if (!['application/json', 'text/event-stream'].includes(mediaType)) {
      res.writeHead(upstream.ok ? 502 : upstream.status, { ...out, 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Format respons layanan AI tidak tersedia.' }));
      return;
    }
    out['content-type'] = contentType;
    if (mediaType === 'text/event-stream') out['x-accel-buffering'] = 'no';
    res.writeHead(upstream.status, out);
    if (!upstream.body) return res.end();
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch {
    if (res.destroyed || res.writableEnded) return;
    if (res.headersSent) return res.destroy();
    res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Tidak bisa menghubungi backend AI.' }));
  } finally {
    clearTimeout(timer);
    ctl.abort();
    res.removeListener('close', cancel);
  }
}
