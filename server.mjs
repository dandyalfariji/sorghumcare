/**
 * Server produksi SorghumCare — BUKAN `vite preview`.
 *
 * Kenapa file ini ada
 * -------------------
 * Situs ini di-deploy sebagai berkas STATIS (Kroombox: Runtime "—"), sehingga
 * proxy `/bima-api` di vite.config.ts tidak punya proses yang menjalankannya:
 * nginx menjawab `405 Not Allowed` (text/html) dan fitur AI mati walaupun
 * katalog, Supabase, dan semua halaman lain tampak normal.
 *
 * `vite preview` TIDAK bisa dipakai sebagai perbaikan: panel menolaknya
 * (errSTART_DEV_SERVER - "runs the development server of a browser frontend
 * (such as ng serve or vite)... This project builds web pages"). Panel hanya
 * bisa menjalankan Node.js, PHP/Laravel, dan situs statis.
 *
 * Jadi: satu proses Node kecil yang
 *   1) menyajikan `dist/` (hasil `npm run build`), dan
 *   2) menyediakan `/bima-api/chat` dengan adapter provider AI yang
 *      dikonfigurasi eksplisit di environment server.
 *
 * Konsekuensi keamanan: kunci API tetap di server. Ia tidak pernah ikut
 * ter-bundle ke JavaScript browser, jadi tidak bisa dibaca lewat DevTools -
 * inilah alasan kita memilih jalur ini daripada mengirim kunci dari klien.
 *
 * Tanpa dependensi baru (hanya modul bawaan Node) supaya `npm ci` di server
 * dan package-lock.json tidak perlu berubah. Butuh Node 18+ (memakai fetch).
 *
 * Env AI yang dibaca (diisi di panel: Settings -> Env):
 *   BIMA_PROVIDER, BIMA_OPENAI_BASE, BIMA_OPENAI_KEY, BIMA_MODEL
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

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')

/**
 * Muat `.env` di samping server ini.
 *
 * Editor Env di panel hosting menyamarkan nilai dan tidak bisa diandalkan untuk
 * menulis kunci panjang, jadi `.env` di disk adalah sumber kebenaran. Variabel
 * yang sudah ada di process.env (dari panel) tetap MENANG, karena panel adalah
 * jalur resmi untuk rotasi kunci.
 */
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
    // Tanpa .env: pakai env panel saja.
  }
}
loadDotEnv()

const PORT = Number(process.env.PORT || 4173)
const HOST = process.env.HOST || '0.0.0.0'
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


function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}


/** Sajikan berkas dari dist/ dengan fallback SPA ke index.html. */
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname)
  if (rel.endsWith('/')) rel += 'index.html'

  // Cegah path traversal.
  const full = path.normalize(path.join(DIST, rel))
  if (!full.startsWith(DIST)) {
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
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-cache',
        })
        res.end(buf)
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

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)

  if (url.pathname === '/bima-api' || url.pathname.startsWith('/bima-api/')) {
    // Mode OpenAI-compatible: backend BIMA lama sudah mati, jadi kontrak BIMA
    // diterjemahkan ke /chat/completions milik penyedia baru.
    if (/\/bima-api\/chat\/?$/.test(url.pathname)) {
      if (!isOpenAiCompatibleMode()) {
        res.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: 'AI belum dikonfigurasi pada server.' }))
        return
      }
      readJsonBody(req)
        .then((body) => handleBimaChat({ body, config: readOpenAiConfig(), res }))
        .catch((err) => {
          if (res.writableEnded) return
          res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ error: 'Body permintaan tidak valid.', detail: String(err?.message || err) }))
        })
      return
    }
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: 'Endpoint AI tidak tersedia.' }))
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('Method not allowed')
    return
  }
  serveStatic(req, res, url)
})

// Streaming AI bisa lama; jangan biarkan Node memutus permintaan di tengah jalan.
server.requestTimeout = 0
server.headersTimeout = 0

server.listen(PORT, HOST, () => {
  console.log(`[server] SorghumCare siap di http://${HOST}:${PORT}`)
  console.log(`[server] dist      : ${DIST}`)
  if (isOpenAiCompatibleMode()) {
    const cfg = readOpenAiConfig()
    console.log(`[server] AI mode   : openai-compatible -> ${cfg.base || '(BIMA_OPENAI_BASE kosong)'}`)
    console.log(`[server] AI model  : ${cfg.model || '(BIMA_MODEL kosong)'}`)
    console.log(`[server] AI key    : ${cfg.key ? 'TERPASANG' : 'BELUM DIISI'}`)
  } else console.log('[server] AI belum dikonfigurasi; provider lama dinonaktifkan')
})
