import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { isOpenAiCompatibleMode, readOpenAiConfig, handleBimaChat, readJsonBody } from './server/bimaAdapter.mjs';
import { resolveBackendOrigin } from './server/config.mjs';

function providerAdapterPlugin(runtimeEnv: Record<string, string>) {
  const merged = () => ({ ...process.env, ...runtimeEnv });
  return {
    name: 'server-side-ai-provider-adapter',
    configureServer(server: any) {
      server.middlewares.use('/bima-api/chat', (req: any, res: any, next: any) => {
        if (req.method !== 'POST' || !isOpenAiCompatibleMode(merged())) return next();
        readJsonBody(req)
          .then((body: unknown) => handleBimaChat({ body, config: readOpenAiConfig(merged()), res }))
          .catch((err: unknown) => {
            if (res.writableEnded) return;
            res.statusCode = 400;
            res.setHeader('content-type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Request body invalid.', detail: String((err as Error)?.message || err) }));
          });
      });
    },
  };
}

export default defineConfig(({mode}) => {
  // RAG BIMA consumer key is injected by the proxy and never bundled.
  const env = loadEnv(mode, process.cwd(), '');
  const bimaApiKey = env.BIMA_API_KEY || '';
  return {
    plugins: [react(), tailwindcss(), providerAdapterPlugin(env as Record<string, string>)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy: {
        '/bima-api': {
          target: resolveBackendOrigin(env),
          changeOrigin: true,
          rewrite: (p: string) => p.replace(/^\/bima-api/, '/api'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('X-Use-RAG', 'true');
              if (bimaApiKey) proxyReq.setHeader('X-Api-Key', bimaApiKey);
            });
          },
        },
      },
    },
    preview: {
      allowedHosts: true as any,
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
