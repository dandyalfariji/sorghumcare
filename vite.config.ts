import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { isOpenAiCompatibleMode, readOpenAiConfig, handleBimaChat, readJsonBody } from './server/bimaAdapter.mjs';
import { readLimits } from './server/config.mjs';
import { proxyBimaRag } from './server/bimaRagProxy.mjs';
import { createAiAccess } from './server/aiAccess.mjs';

function providerAdapterPlugin(runtimeEnv: Record<string, string>) {
  const merged = { ...runtimeEnv, ...process.env };
  const authorize = createAiAccess({ env: merged });
  const { maxBodyBytes } = readLimits(merged);
  return {
    name: 'server-side-ai-provider-adapter',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        try {
          const pathname = new URL(req.url || '/', 'http://localhost').pathname;
          if (pathname !== '/bima-api' && !pathname.startsWith('/bima-api/')) return next();
          if (!/^\/bima-api\/chat\/?$/.test(pathname)) {
            res.writeHead(404).end();
            return;
          }
          if (!(await authorize(req, res))) return;
          if ((req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') {
            res.writeHead(415, { 'content-type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: 'Content-Type harus application/json.' }));
            return;
          }
          const body = await readJsonBody(req, maxBodyBytes);
          if (res.destroyed) return;
          if (!isOpenAiCompatibleMode(merged)) return await proxyBimaRag(req, res, body, merged);
          await handleBimaChat({ body, config: readOpenAiConfig(merged), res });
        } catch {
          if (res.destroyed || res.writableEnded) return;
          if (res.headersSent) return res.destroy();
          res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Request body invalid.' }));
        }
      });
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), providerAdapterPlugin(env as Record<string, string>)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // Bundle sebelumnya satu chunk 1.106 kB (309 kB gzip) — Vite sendiri
      // memperingatkan batas 500 kB. Library besar dipisah ke chunk sendiri
      // supaya unduhan awal lebih kecil dan cache bertahan saat kode app berubah.
      //
      // Catatan: `src/lib/supabase.ts` di-import dinamis di beberapa tempat TAPI
      // juga statis di belasan file, sehingga Rollup tidak bisa memindahkannya ke
      // chunk terpisah ("dynamic import will not move module into another chunk").
      // Karena itu Supabase dipisah lewat manualChunks berdasarkan nama modul,
      // bukan mengandalkan dynamic import.
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('@supabase') || id.includes('postgrest')) return 'vendor-supabase';
              if (id.includes('motion') || id.includes('framer')) return 'vendor-motion';
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
              return 'vendor';
            }
            return undefined;
          },
        },
      },
      chunkSizeWarningLimit: 700,
    },
  };
});
