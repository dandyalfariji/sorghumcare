export function envInt(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}

export function resolveBackendOrigin(env = process.env) {
  return String(env.BIMA_BACKEND_ORIGIN || '').trim().replace(/\/+$/, '')
}

export function readLimits(env = process.env) {
  return {
    maxBodyBytes: envInt(env.BIMA_MAX_BODY_BYTES, 2_000_000),
    maxTokens: envInt(env.BIMA_MAX_TOKENS, 8192),
    historyLimit: envInt(env.BIMA_HISTORY_LIMIT, 20),
  }
}
