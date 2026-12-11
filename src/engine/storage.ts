// Safe localStorage wrapper (storage can be missing or throw in some embedded browsers).
const PREFIX = 'hons102:';
export function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(PREFIX + key); return v === null ? fallback : (JSON.parse(v) as T); } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* ignore */ }
}
