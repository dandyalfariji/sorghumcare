// Offline fixtures only: no live inference, real credentials, or network requests.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const appLocation = new URL('https://sorghumcare.example.invalid/');
const fixtureAccessToken = 'synthetic-session-token';
const offlineSupabase = {
  name: 'offline-supabase',
  setup(bundle) {
    bundle.onResolve({ filter: /^\.\.\/lib\/supabase$/ }, () => ({ path: 'supabase', namespace: 'fixture' }));
    bundle.onLoad({ filter: /^supabase$/, namespace: 'fixture' }, () => ({
      contents: `export async function ensureAnonymousSession() {}
        export const supabase = { auth: { async getSession() {
          return { data: { session: { access_token: ${JSON.stringify(fixtureAccessToken)} } } };
        } } };`,
    }));
  },
};
const temp = await mkdtemp(path.join(os.tmpdir(), 'bima-prompts-'));
let checks = 0;
const check = (label, fn) => { fn(); checks++; console.log(`PASS ${label}`); };
try {
  const entries = ['bimaPrompts', 'recipeGuard', 'bimaClient', 'recipeGenerator'];
  for (const entry of entries) await build({ entryPoints: [`src/services/${entry}.ts`], bundle: true, platform: 'node', format: 'esm', outfile: path.join(temp, `${entry}.mjs`), define: { 'import.meta.env': '{}' }, logLevel: 'silent', plugins: [offlineSupabase] });
  const load = name => import(pathToFileURL(path.join(temp, `${name}.mjs`)));
  const prompts = await load('bimaPrompts');
  const guard = await load('recipeGuard');
  const client = await load('bimaClient');
  const generator = await load('recipeGenerator');
  const fixture = { title: 'Bubur sorgum (fixture uji)', ingredients: [{ name: 'Biji sorgum', amount: '100 gram' }], steps: Array.from({ length: 6 }, (_, i) => ({ stepNumber: i + 1, title: `Langkah ${i + 1}`, instruction: 'Instruksi fixture pengujian.' })), nutritionHighlight: { title: 'Klaim fixture', caloriesEstimate: 999 } };
  check('kontrak resep lengkap diterima', () => assert.equal(guard.recipeContractIssues(fixture).length, 0));
  for (const bad of ['', 'secukupnya', '0 gram', '-2 gram', '100', '1/0 sdt']) check(`takaran invalid ${JSON.stringify(bad)} ditolak`, () => assert.ok(guard.recipeContractIssues({ ...fixture, ingredients: [{ name: 'Sorgum', amount: bad }] }).length));
  for (const amount of ['0,5 gram', '1/2 sdt', '100ml']) check(`takaran ${amount} diterima`, () => assert.equal(guard.recipeContractIssues({ ...fixture, ingredients: [{ name: 'Sorgum', amount }] }).length, 0));
  for (const override of [{ ingredients: [] }, { ingredients: [null] }, { steps: [] }, { steps: [null] }, { ingredients: [{ name: 'Terigu', amount: '100 gram' }] }]) check('bahan/langkah/sorgum wajib', () => assert.ok(guard.recipeContractIssues({ ...fixture, ...override }).length));
  check('nutrisi tanpa referensi tidak diteruskan, input tidak dimutasi', () => { const { repaired } = guard.validateRecipe(fixture); assert.equal(repaired.nutritionHighlight.caloriesEstimate, undefined); assert.equal(fixture.nutritionHighlight.caloriesEstimate, 999); });
  check('prompt keselamatan, referensi kosong, review dan JSON terpusat', () => { const p = prompts.recipePromptRules(); for (const fragment of ['KEAMANAN', 'RAG nonaktif', 'PEMERIKSAAN SEBELUM OUTPUT', 'ingredients', 'steps', 'unpayload']) assert.ok(p.includes(fragment)); assert.ok(!prompts.proseConversionBlock('draft').includes('SUDAH benar')); });
  globalThis.window = { location: appLocation };
  let calls = [];
  globalThis.fetch = async (url, options) => { calls.push({ url, ...options, payload: JSON.parse(options.body) }); return new Response(JSON.stringify({ response: 'Jawaban fixture' }), { headers: { 'Content-Type': 'application/json' } }); };
  await client.bimaChat('Apa itu sorgum?', [{ role: 'user', content: 'Riwayat' }], { useRag: false, stream: false });
  check('transport message/history dan headers tetap, general prompt terkirim', () => { assert.equal(calls[0].url, '/bima-api/chat'); assert.equal(calls[0].headers['X-Use-RAG'], 'false'); assert.deepEqual(Object.keys(calls[0].payload).sort(), ['history', 'message']); assert.ok(calls[0].payload.message.includes(prompts.NO_REFERENCE_CONTEXT)); assert.equal(calls[0].headers['X-Api-Key'], undefined); assert.equal(calls[0].headers.Authorization, `Bearer ${fixtureAccessToken}`); assert.equal(calls[0].redirect, 'error'); });
  const externalEndpoint = 'https://external.example.invalid/chat';
  client.configureAiRuntime({ endpointOverride: externalEndpoint });
  await client.bimaChat('Pesan fixture', [], { stream: false });
  check('override eksternal tidak menerima token sesi', () => { assert.equal(calls[1].url, externalEndpoint); assert.equal(calls[1].headers.Authorization, undefined); });
  client.configureAiRuntime({ endpointOverride: null });
  const sse = obj => new Response(`data: ${JSON.stringify({ delta: JSON.stringify(obj) })}\n\ndata: [DONE]\n\n`, { headers: { 'Content-Type': 'text/event-stream' } });
  calls = [];
  globalThis.fetch = async (url, options) => { calls.push(JSON.parse(options.body)); return sse(calls.length === 1 ? { ...fixture, steps: [] } : fixture); };
  const result = await generator.generateCustomRecipeQueryAsync('Buat bubur sorgum');
  check('alur nyata retry langkah kosong lalu hasil lengkap tanpa angka gizi palsu', () => { assert.equal(calls.length, 2); assert.equal(result.steps.length, 6); assert.equal(result.nutritionHighlight.caloriesEstimate, undefined); assert.ok(calls[0].message.includes(prompts.REVIEWER_SYSTEM_PROMPT)); });
  calls = [];
  globalThis.fetch = async (url, options) => { calls.push(JSON.parse(options.body)); return sse({ status: 'unpayload', message: 'Bahan berbahaya ditolak.', suggestions: [] }); };
  await assert.rejects(generator.generateCustomRecipeQueryAsync('fixture berbahaya'), /Bahan berbahaya/);
  check('penolakan aman tidak dipaksa retry menjadi resep', () => assert.equal(calls.length, 1));
  calls = [];
  globalThis.fetch = async () => { calls.push(1); return sse({ ...fixture, ingredients: [{ name: 'Sorgum', amount: '' }] }); };
  await assert.rejects(generator.generateCustomRecipeQueryAsync('fixture tidak lengkap'), /tidak lengkap/);
  check('retry terbatas, resep tanpa takaran tidak lolos', () => assert.equal(calls.length, 4));
  calls = [];
  globalThis.fetch = async () => { calls.push(1); return new Response(`data: ${JSON.stringify({ delta: JSON.stringify(fixture) })}\n\ndata: ${JSON.stringify({ validation: { verdict: 'tidak_valid', score: 0, issues: [{ aspect: 'Keamanan', problem: 'Fixture berbahaya' }] } })}\n\ndata: [DONE]\n\n`); };
  const reviewed = await generator.generateCustomRecipeQueryAsync('fixture reviewer');
  check('verdict reviewer SSE tidak lagi memblokir resep', () => { assert.equal(calls.length, 1); assert.equal(reviewed.steps.length, 6); });
  console.log(`${checks} checks passed (offline fixtures; bukan hasil generasi AI nyata).`);
} finally { delete globalThis.window; await rm(temp, { recursive: true, force: true }); }
