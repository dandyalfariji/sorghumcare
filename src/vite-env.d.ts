/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_BIMA_API_URL?: string;
  readonly VITE_AI_NO_CONTENT_TIMEOUT_MS?: string;
  readonly VITE_AI_CLIENT_TIMEOUT_MS?: string;
  readonly VITE_AI_MAX_TOKENS?: string;
  readonly VITE_AVATAR_BASE_URL?: string;
  readonly DEV?: boolean;
  readonly PROD?: boolean;
  readonly MODE?: string;
  readonly SSR?: boolean;
  [key: string]: any;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}