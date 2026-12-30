const KEY = 'cloud-island-progress';
const VERSION = 1;

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) ?? {};
    if (!raw._v) return migrate(raw);
    return raw;
  } catch { return {}; }
}

function migrate(old) {
  const data = { ...old, _v: VERSION };
  save(data);
  return data;
}

export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...data, _v: VERSION })); } catch { /* private mode */ }
}

export function clear() {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}

export function merge(a = {}, b = {}) {
  const out = {};
  for (const zone of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (zone === '_v') continue;
    out[zone] = { ...a[zone], ...b[zone] };
  }
  out._v = VERSION;
  return out;
}
