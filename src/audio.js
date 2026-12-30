import { voiceFile } from './voice-id.js';

// Recorded voices (made by scripts/make-voices.js) are used first, the browser's voice otherwise.
let muted = false;
let player = null;
let chosen = null;
const synth = globalThis.speechSynthesis;
const recorded = fetch('/voice/manifest.json').then((r) => r.json()).then((list) => new Set(list)).catch(() => new Set());
const PITCH = { pelican: 1.05, turtle: 0.85, robot: 1.15, wizard: 0.75 };
const score = (v) => (/natural|neural/i.test(v.name) ? 3 : 0) + (/google|samantha|aria|jenny/i.test(v.name) ? 2 : 0) + (v.lang === 'en-US' ? 1 : 0);

export const voices = () => (synth?.getVoices() ?? []).filter((v) => v.lang.startsWith('en')).sort((a, b) => score(b) - score(a));
export function setVoice(name) { chosen = name; }
export function setMuted(value) { muted = value; if (value) stop(); }

let turn = 0;
export function stop() {
  turn += 1;
  synth?.cancel();
  player?.pause();
}

export async function say(text, mascot, onStart, onEnd) {
  stop();
  if (muted) return;
  const mine = turn;
  const file = voiceFile(mascot, text);
  const files = await recorded;
  if (mine !== turn) return;
  if (files.has(file)) {
    player = new Audio(`/voice/${file}`);
    player.onplay = onStart;
    player.onended = player.onpause = onEnd;
    player.play().catch(() => {});
    return;
  }
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(text);
  const all = voices();
  u.voice = all.find((v) => v.name === chosen) ?? all[0] ?? null;
  u.lang = u.voice?.lang ?? 'en-US';
  u.pitch = PITCH[mascot] ?? 1;
  u.onstart = onStart;
  u.onend = u.onerror = onEnd;
  synth.speak(u);
}
