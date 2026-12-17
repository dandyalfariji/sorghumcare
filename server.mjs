/**
 * Server produksi SorghumCare — BUKAN `vite preview`.
 *
 * Kenapa file ini ada
 * -------------------
 * Node menyajikan `dist/` dan mem-proxy `/bima-api/*` ke RAG BIMA. Consumer
 * key hanya dibaca di server dan tidak pernah dikirim ke bundle/browser.
 *
 * Konsekuensi keamanan: kunci API tetap di server. Ia tidak pernah ikut
 * ter-bundle ke JavaScript browser, jadi tidak bisa dibaca lewat DevTools -
 * inilah alasan kita memilih jalur ini daripada mengirim kunci dari klien.
 *
 * Tanpa dependensi tambahan; memerlukan Node 18+ (fetch bawaan).
 *
 * Env RAG BIMA (lokal: .env; production: panel Env):
 *   BIMA_API_KEY, BIMA_BACKEND_ORIGIN
 *   PORT                 (otomatis dari panel)
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  isOpenAiCompatibleMode,
  readOpenAiConfig,
  handleBimaChat,
  readJsonBody,
} from './server/bimaAdapter.mjs'
import { resolveBackendOrigin } from './server/config.mjs'
import { proxyBimaRag } from './server/bimaRagProxy.mjs'
import { createAiAccess } from './server/aiAccess.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')

/** Muat .env lokal; environment yang disediakan host tetap diprioritaskan. */
function loadDotEnv() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq < 1) continue
      const key = trimmed.slice(0, eq).trim()
      let value = trimmed.slice(eq + 1).trim()
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1)
      }
      if (key && process.env[key] === undefined) process.env[key] = value
    }
  } catch {
    // Tanpa .env lokal: gunakan environment host.
  }
}
loadDotEnv()

const PORT = Number(process.env.PORT || 4173)
const HOST = process.env.HOST || '0.0.0.0'
const BACKEND = resolveBackendOrigin()
const authorizeAi = createAiAccess()
const API_KEY = (process.env.BIMA_API_KEY || '').trim()
const PUBLIC_ENV_KEYS = [
  'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY',
  'VITE_AI_NO_CONTENT_TIMEOUT_MS',
  'VITE_AI_CLIENT_TIMEOUT_MS', 'VITE_AI_MAX_TOKENS', 'VITE_AVATAR_BASE_URL',
]
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}


function runtimeEnvScript() {
  const out = {}
  for (const key of PUBLIC_ENV_KEYS) {
    if (process.env[key]) out[key] = process.env[key]
  }
  return '<script>window.__ENV__=' + JSON.stringify(out).replace(/</g, '\\u003c') + '</script>'
}

function sendIndex(res, buf) {
  const html = buf.toString('utf8').replace('<!--RUNTIME_ENV-->', () => runtimeEnvScript())
  res.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-cache',
  })
  res.end(html)
}

/** Sajikan berkas dari dist/ dengan fallback SPA ke index.html. */
function serveStatic(req, res, url) {
  let rel
  try {
    rel = decodeURIComponent(url.pathname)
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('Bad request')
    return
  }
  if (rel.endsWith('/')) rel += 'index.html'

  // Cegah path traversal.
  const full = path.normalize(path.join(DIST, rel))
  if (full !== DIST && !full.startsWith(DIST + path.sep)) {
    res.writeHead(403).end('Forbidden')
    return
  }

  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      // Fallback SPA: rute aplikasi (mis. /#/admin) bukan berkas nyata.
      const idx = path.join(DIST, 'index.html')
      fs.readFile(idx, (e2, buf) => {
        if (e2) {
          res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
          res.end('Not found. Apakah `npm run build` sudah dijalankan?')
          return
        }
        sendIndex(res, buf)
      })
      return
    }

    if (full === path.join(DIST, 'index.html')) {
      fs.readFile(full, (e3, buf) => {
        if (e3) {
          res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
          res.end('Server error')
          return
        }
        sendIndex(res, buf)
      })
      return
    }

    const ext = path.extname(full).toLowerCase()
    // Aset ber-hash aman di-cache lama; HTML tidak.
    const isHashedAsset = /^\/assets\//.test(rel)
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'content-length': st.size,
      'cache-control': isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
    })
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    fs.createReadStream(full).pipe(res)
  })
}

async function route(req, res) {
  const url = new URL(req.url || '/', 'http://localhost')

  if (url.pathname === '/bima-api' || url.pathname.startsWith('/bima-api/')) {
    if (!/^\/bima-api\/chat\/?$/.test(url.pathname)) {
      res.writeHead(404).end()
      return
    }
    if (!(await authorizeAi(req, res))) return
    if ((req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') {
      res.writeHead(415, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ error: 'Content-Type harus application/json.' }))
      return
    }
    let body
    try {
      body = await readJsonBody(req)
    } catch {
      if (res.destroyed) return
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ error: 'Request body invalid.' }))
      return
    }
    if (res.destroyed) return
    if (!isOpenAiCompatibleMode()) return proxyBimaRag(req, res, body)
    await handleBimaChat({ body, config: readOpenAiConfig(), res })
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('Method not allowed')
    return
  }
  serveStatic(req, res, url)
}

const server = http.createServer({ requestTimeout: 60_000, headersTimeout: 15_000 }, (req, res) => {
  route(req, res).catch(() => {
    if (res.destroyed || res.writableEnded) return
    if (res.headersSent) return res.destroy()
    res.writeHead(500).end()
  })
})

server.listen(PORT, HOST, () => {
  console.log(`[server] SorghumCare siap di http://${HOST}:${PORT}`)
  console.log(`[server] dist      : ${DIST}`)
  if (isOpenAiCompatibleMode()) {
    const cfg = readOpenAiConfig()
    console.log(`[server] provider : OpenAI-compatible (${cfg.base})`)
    console.log(`[server] model    : ${cfg.model}`)
    console.log(`[server] key      : ${cfg.key ? 'TERPASANG' : 'BELUM DIISI'}`)
  } else {
    console.log(`[server] RAG BIMA : /bima-api/chat -> ${BACKEND ? `${BACKEND}/api/chat` : 'BELUM DIISI (BIMA_BACKEND_ORIGIN)'}`)
    console.log(`[server] X-Api-Key : ${API_KEY ? 'TERPASANG' : 'BELUM DIISI'}`)
  }
})
