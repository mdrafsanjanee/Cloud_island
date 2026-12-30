// Same line and same mascot always give the same file name.
export function voiceFile(mascot, text) {
  let hash = 2166136261;
  for (const ch of `${mascot}|${text}`) hash = Math.imul(hash ^ ch.codePointAt(0), 16777619);
  return `${mascot}-${(hash >>> 0).toString(36)}.mp3`;
}
