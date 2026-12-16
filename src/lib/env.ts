declare global {
  interface Window {
    __ENV__?: Record<string, string | undefined>;
  }
}

export function publicEnv(key: string): string | undefined {
  const runtime = typeof window !== 'undefined' ? window.__ENV__?.[key] : undefined;
  if (runtime) return runtime;
  const built = (import.meta.env as Record<string, unknown>)[key];
  return typeof built === 'string' && built ? built : undefined;
}
