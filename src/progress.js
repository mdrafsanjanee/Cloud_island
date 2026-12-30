const KEY = 'cloud-island-progress';

export function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode */ }
}

export function clear() {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}

// A step finished on any device stays finished.
export function merge(a = {}, b = {}) {
  const out = {};
  for (const zone of new Set([...Object.keys(a), ...Object.keys(b)])) out[zone] = { ...a[zone], ...b[zone] };
  return out;
}
