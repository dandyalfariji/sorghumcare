export const DEFAULT_BACKEND_ORIGIN = 'https://api.llmsorgum.online'

export function resolveBackendOrigin(env = process.env) {
  return String(env.BIMA_BACKEND_ORIGIN || DEFAULT_BACKEND_ORIGIN).trim().replace(/\/+$/, '')
}
