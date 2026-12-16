import { handleBimaChat, toChatCompletionsPayload, readOpenAiConfig } from '../server/bimaAdapter.mjs';

let pass = 0;
let fail = 0;
function check(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

const config = {
  base: 'http://upstream.test/v1',
  key: 'sk-test',
  model: 'test/model',
  systemPrompt: 'SYS',
  timeoutMs: 5000,
  ready: true,
};

// 1. Kontrak BIMA -> payload OpenAI
const payload = toChatCompletionsPayload(
  { message: 'Buat resep sorgum', history: [{ role: 'user', content: 'halo' }, { role: 'assistant', content: 'hai' }] },
  config,
  { stream: true }
);
check('system prompt di depan', payload.messages[0].role === 'system' && payload.messages[0].content === 'SYS');
check('history diteruskan', payload.messages.length === 4);
check('pesan terakhir user', payload.messages.at(-1).content === 'Buat resep sorgum');
check('model dari config', payload.model === 'test/model');
check('stream aktif', payload.stream === true);

// 2. History sampah dibuang
const dirty = toChatCompletionsPayload(
  { message: 'x', history: [null, { role: 'tool', content: 'y' }, { role: 'user', content: '' }, { role: 'user', content: 'ok' }] },
  config,
  { stream: false }
);
check('history tidak valid disaring', dirty.messages.length === 3 && dirty.messages.at(-2).content === 'ok');

// 3. Upstream error 403 upgrade_required -> pesan jelas
function fakeRes() {
  const out = { status: null, headers: {}, body: '', ended: false, writableEnded: false };
  out.writeHead = (s, h) => { out.status = s; out.headers = h || {}; };
  out.write = (t) => { out.body += t; return true; };
  out.end = (t) => { if (typeof t === 'string') out.body += t; out.ended = true; out.writableEnded = true; };
  return out;
}

const forbidden = {
  ok: false,
  status: 403,
  text: async () => JSON.stringify({ error: { message: 'Go plan blocked', code: 'upgrade_required' } }),
};

const res403 = fakeRes();
await handleBimaChat({ body: { message: 'hi' }, config, res: res403, fetchImpl: async () => forbidden });
check('403 diteruskan sebagai status', res403.status === 403);
check('pesan upgrade_required dijelaskan', /paket\/kuota/i.test(res403.body) && /Go plan blocked/.test(res403.body));
check('tidak ada kunci di body error', !res403.body.includes('sk-test'));

// 4. Sukses streaming -> SSE delta + [DONE]
function sseStream(chunks) {
  return new ReadableStream({
    start(controller) {
      const enc = new TextEncoder();
      for (const c of chunks) controller.enqueue(enc.encode(c));
      controller.close();
    },
  });
}
const okResp = {
  ok: true,
  status: 200,
  body: sseStream([
    'data: {"choices":[{"delta":{"content":"Halo"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":" dunia"}}]}\n\n',
    'data: [DONE]\n\n',
  ]),
};
const resOk = fakeRes();
await handleBimaChat({ body: { message: 'hi' }, config, res: resOk, fetchImpl: async () => okResp });
check('SSE 200', resOk.status === 200 && resOk.headers['content-type'].includes('text/event-stream'));
check('delta digabung benar', resOk.body.includes('"delta":"Halo"') && resOk.body.includes('"delta":" dunia"'));
check('diakhiri [DONE]', resOk.body.trimEnd().endsWith('data: [DONE]'));

// 5. Upstream kosong -> tidak lulus sebagai resep kosong
const emptyResp = { ok: true, status: 200, body: sseStream(['data: {"choices":[{"delta":{}}]}\n\n']) };
const resEmpty = fakeRes();
await handleBimaChat({ body: { message: 'hi' }, config, res: resEmpty, fetchImpl: async () => emptyResp });
check('upstream kosong dilaporkan jujur', /tidak mengirim isi jawaban/i.test(resEmpty.body));

// 6. Konfigurasi belum lengkap -> 503 tanpa memanggil upstream
let called = false;
const resCfg = fakeRes();
await handleBimaChat({
  body: { message: 'hi' },
  config: { ...config, model: '', ready: false },
  res: resCfg,
  fetchImpl: async () => { called = true; return okResp; },
});
check('config kurang -> 503', resCfg.status === 503);
check('config kurang -> upstream tidak dipanggil', called === false);

// 7. readOpenAiConfig membaca env
const cfg = readOpenAiConfig({ BIMA_OPENAI_BASE: 'http://x/v1/', BIMA_OPENAI_KEY: 'k', BIMA_MODEL: 'm' });
check('base trailing slash dibuang', cfg.base === 'http://x/v1');
check('ready true saat lengkap', cfg.ready === true);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
