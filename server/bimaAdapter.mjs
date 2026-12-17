/**
 * Adapter untuk mempertahankan kontrak chat UI SorghumCare melalui provider
 * OpenAI-compatible yang dikonfigurasi server-side. Key tidak pernah ke browser.
 */

import { envInt, readLimits } from './config.mjs';

const DEFAULT_SYSTEM = [
  'Anda adalah BIMA / SorghumCare AI, asisten sorgum, pangan, gizi, dan pertanian.',
  'Jawab dalam Bahasa Indonesia. Jangan mengarang sumber, harga, atau angka gizi.',
].join(' ');

/** Mode OpenAI-compatible aktif hanya bila konfigurasi server-side lengkap. */
export function isOpenAiCompatibleMode(env = process.env) {
  const provider = String(env.BIMA_PROVIDER || '').trim().toLowerCase();
  if (provider === 'openai') return true;
  if (provider && provider !== 'openai') return false;
  if (String(env.BIMA_OPENAI_BASE || '').trim()) return true;
  if (String(env.BIMA_OPENAI_KEY || '').trim()) return true;
  return false;
}

export function readOpenAiConfig(env = process.env) {
  const base = String(env.BIMA_OPENAI_BASE || '').trim().replace(/\/+$/, '');
  const key = String(env.BIMA_OPENAI_KEY || '').trim();
  const model = String(env.BIMA_MODEL || '').trim();
  const systemPrompt = String(env.BIMA_SYSTEM_PROMPT || '').trim() || DEFAULT_SYSTEM;
  const timeoutMs = envInt(env.BIMA_OPENAI_TIMEOUT_MS, 240_000);
  const { maxTokens, historyLimit } = readLimits(env);
  return { base, key, model, systemPrompt, timeoutMs, maxTokens, historyLimit, ready: Boolean(base && key && model) };
}

/**
 * Terjemahkan body BIMA menjadi payload chat completions.
 * Prompt resep/general sudah disusun aplikasi di dalam `message`, jadi isinya
 * dikirim sebagai pesan user — bukan dipotong atau ditafsir ulang di sini.
 */
export function toChatCompletionsPayload(body, config, { stream = true } = {}) {
  const history = Array.isArray(body?.history) ? body.history : [];
  const messages = [{ role: 'system', content: config.systemPrompt }];

  for (const item of history.slice(-(config.historyLimit || 20))) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role;
    const content = typeof item.content === 'string' ? item.content : '';
    if (!content.trim()) continue;
    if (role !== 'user' && role !== 'assistant' && role !== 'system') continue;
    messages.push({ role, content });
  }

  const message = typeof body?.message === 'string' ? body.message : '';
  messages.push({ role: 'user', content: message });

  return { model: config.model, messages, stream, max_tokens: config.maxTokens || 8192 };
}

function sse(data) {
  return `data: ${typeof data === 'string' ? data : JSON.stringify(data)}\n\n`;
}

/**
 * Jalankan permintaan ke upstream OpenAI-compatible dan tulis balasan sebagai
 * SSE bergaya BIMA ke `res`. Melempar Error berisi pesan yang bisa dibaca
 * pengguna bila upstream menolak.
 */
export async function handleBimaChat({ body, config, res, fetchImpl = fetch }) {
  if (!config.ready) {
    res.writeHead(503, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      error: 'Konfigurasi AI belum lengkap.',
      missing: [
        !config.base && 'BIMA_OPENAI_BASE',
        !config.key && 'BIMA_OPENAI_KEY',
        !config.model && 'BIMA_MODEL',
      ].filter(Boolean),
    }));
    return;
  }

  const payload = toChatCompletionsPayload(body, config, { stream: true });
  const ctl = new AbortController();
  const cancel = () => ctl.abort();
  const timer = setTimeout(cancel, config.timeoutMs);
  const cleanup = () => {
    clearTimeout(timer);
    res.removeListener?.('close', cancel);
  };
  res.once?.('close', cancel);

  let upstream;
  try {
    if (res.destroyed) { cleanup(); return; }
    upstream = await fetchImpl(`${config.base}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${config.key}`,
      },
      body: JSON.stringify(payload),
      signal: ctl.signal,
    });
  } catch (err) {
    cleanup();
    if (res.destroyed || res.writableEnded) return;
    const msg = String(err?.message || err);
    res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      error: ctl.signal.aborted
        ? `AI tidak menjawab dalam ${Math.round(config.timeoutMs / 1000)} detik.`
        : 'Tidak bisa menghubungi layanan AI.',
      detail: msg,
    }));
    return;
  }

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => '');
    cleanup();
    if (res.destroyed || res.writableEnded) return;
    let message = `Layanan AI menolak permintaan (HTTP ${upstream.status}).`;
    try {
      const parsed = JSON.parse(detail);
      const upstreamMessage = parsed?.error?.message || parsed?.message;
      if (upstreamMessage) message = String(upstreamMessage);
      if (parsed?.error?.code === 'upgrade_required') {
        message += ' Periksa paket/kuota penyedia AI Anda.';
      }
    } catch { /* body bukan JSON */ }
    res.writeHead(upstream.status, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: message, status: upstream.status }));
    return;
  }

  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive',
    'x-accel-buffering': 'no',
  });

  const send = (text) => { if (!res.destroyed && !res.writableEnded) res.write(text); };

  try {
    if (!upstream.body) {
      send(sse('[DONE]'));
      res.end();
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let sawContent = false;

    for await (const chunk of upstream.body) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const raw of lines) {
        const line = raw.trim();
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;

        let obj;
        try { obj = JSON.parse(data); } catch { continue; }

        const delta = obj?.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          sawContent = true;
          send(sse({ delta }));
        }
        const alt = obj?.choices?.[0]?.message?.content;
        if (typeof alt === 'string' && alt.length > 0) {
          sawContent = true;
          send(sse({ delta: alt }));
        }
      }
    }

    if (!sawContent) {
      send(sse({ delta: 'Model AI tidak mengirim isi jawaban. Coba lagi.' }));
    }
    send(sse('[DONE]'));
  } catch (err) {
    const msg = String(err?.message || err);
    send(sse({ delta: `\n\nKoneksi ke AI terputus: ${msg}` }));
    send(sse('[DONE]'));
  } finally {
    cleanup();
    if (!res.destroyed && !res.writableEnded) res.end();
  }
}

/** Baca body JSON permintaan (dipakai middleware Vite dan server produksi). */
export async function readJsonBody(req, limitBytes = readLimits().maxBodyBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limitBytes) throw new Error('Body terlalu besar');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
