// Original flat cartoon art. Each story beat reveals a different prop.
export const pelican = `
<g class="bob"><ellipse cx="90" cy="150" rx="46" ry="52" fill="#fff" stroke="#16324f" stroke-width="4"/>
<circle cx="98" cy="86" r="30" fill="#fff" stroke="#16324f" stroke-width="4"/>
<path d="M116 84 L188 98 Q160 134 116 100 Z" fill="#ffb627" stroke="#16324f" stroke-width="4" stroke-linejoin="round"/>
<circle class="blink" cx="104" cy="78" r="5" fill="#16324f"/>
<path d="M62 138 q28 8 30 46" fill="none" stroke="#16324f" stroke-width="4"/>
<path d="M76 200 v18 M106 200 v18" stroke="#ff7a30" stroke-width="8" stroke-linecap="round"/></g>`;

const turtle = `
<g class="bob"><path d="M36 190 Q34 100 100 98 Q166 100 164 190 Z" fill="#3f9b63" stroke="#16324f" stroke-width="4"/>
<path d="M70 120 L100 112 L130 120 L134 152 L100 166 L66 152 Z" fill="#6fc48a" stroke="#16324f" stroke-width="4"/>
<circle cx="172" cy="140" r="30" fill="#b6e27a" stroke="#16324f" stroke-width="4"/>
<circle class="blink" cx="182" cy="132" r="5" fill="#16324f"/><path d="M170 154 q12 8 24 -2" fill="none" stroke="#16324f" stroke-width="4"/>
<path d="M146 114 q26 -28 52 0 Z" fill="#7b5ea7" stroke="#16324f" stroke-width="4"/>
<path d="M58 190 v22 M142 190 v22" stroke="#b6e27a" stroke-width="18" stroke-linecap="round"/></g>`;

const robot = `
<g class="bob"><path d="M100 52 V30" stroke="#16324f" stroke-width="4"/><circle class="blink" cx="100" cy="26" r="8" fill="#e8684a" stroke="#16324f" stroke-width="4"/>
<rect x="62" y="52" width="76" height="56" rx="14" fill="#cfd8e3" stroke="#16324f" stroke-width="4"/>
<circle class="blink" cx="84" cy="76" r="7" fill="#16324f"/><circle class="blink" cx="116" cy="76" r="7" fill="#16324f"/>
<path d="M84 94 q16 10 32 0" fill="none" stroke="#16324f" stroke-width="4"/>
<rect x="56" y="114" width="88" height="66" rx="12" fill="#5bc0de" stroke="#16324f" stroke-width="4"/>
<circle cx="100" cy="146" r="14" fill="#ffd23f" stroke="#16324f" stroke-width="4"/>
<path d="M56 126 L30 156 M144 126 L170 104 M80 180 v30 M120 180 v30" stroke="#16324f" stroke-width="10" stroke-linecap="round"/></g>`;

const wizard = `
<g class="bob"><path d="M100 100 L52 210 H148 Z" fill="#7b5ea7" stroke="#16324f" stroke-width="4" stroke-linejoin="round"/>
<circle cx="100" cy="92" r="30" fill="#ffd9b8" stroke="#16324f" stroke-width="4"/>
<path d="M76 102 Q100 170 124 102 Q100 118 76 102 Z" fill="#fff" stroke="#16324f" stroke-width="4" stroke-linejoin="round"/>
<path d="M58 72 H142 L104 8 Z" fill="#4a6fa5" stroke="#16324f" stroke-width="4" stroke-linejoin="round"/>
<path class="blink" d="M84 88 h12 M106 88 h12" stroke="#16324f" stroke-width="5" stroke-linecap="round"/>
<path d="M140 150 L178 108" stroke="#8a5a3b" stroke-width="7" stroke-linecap="round"/><circle class="blink" cx="182" cy="102" r="9" fill="#ffd23f" stroke="#16324f" stroke-width="4"/></g>`;

export const mascots = { pelican, turtle, robot, wizard };

const box = (x, y, label, fill) => `<g class="pop"><rect x="${x}" y="${y}" width="96" height="70" rx="12" fill="${fill}" stroke="#16324f" stroke-width="4"/><text x="${x + 48}" y="${y + 43}" text-anchor="middle">${label}</text></g>`;

const bucket = (extra = '') => `<g class="pop"><path d="M236 122 H322 L308 194 H250 Z" fill="#5bc0de" stroke="#16324f" stroke-width="4" stroke-linejoin="round"/><ellipse cx="279" cy="122" rx="43" ry="11" fill="#d5f0ff" stroke="#16324f" stroke-width="4"/><text x="279" y="168" text-anchor="middle">${extra}</text></g>`;

const props = {
  lost: box(230, 120, '💻💥', '#ffd9d0'),
  pelican: box(230, 120, '☁️ S3', '#d5f0ff'),
  bucket: bucket(),
  object: bucket() + '<g class="drop"><text x="262" y="70" font-size="40">🖼️</text></g>',
  lock: bucket('🔒'),
  copies: box(200, 60, '🖼️', '#d5f0ff') + box(270, 140, '🖼️', '#d5f0ff') + box(150, 160, '🖼️', '#d5f0ff'),
  problem: box(240, 120, '🗝️ 😱', '#ffd9d0'),
  guard: box(240, 120, '🛡️ IAM', '#d5f0ff'),
  root: box(240, 120, '👑 root', '#ffe29a'),
  user: box(240, 120, '🙂 rina', '#d5f0ff'),
  policy: box(240, 120, '📜 rules', '#fff'),
  least: box(240, 120, '👀 read', '#d8f5c8'),
  role: box(240, 120, '🎫 visitor', '#e8dcf7'),
  busy: box(240, 120, '💻🔥', '#ffd9d0'),
  robot: box(240, 120, '🖥️ EC2', '#d5f0ff'),
  instance: box(240, 120, '🖥️ on', '#d8f5c8'),
  ami: box(240, 120, '💿 AMI', '#e8dcf7'),
  type: box(190, 160, 'small', '#fff') + box(270, 100, 'BIG', '#ffe29a'),
  stop: box(190, 120, '⏸ stop', '#ffe29a') + box(276, 120, '🗑 end', '#ffd9d0'),
  idle: box(240, 120, '🖥️ 💤', '#e6ecf2'),
  wizard: box(240, 120, 'λ Lambda', '#e8dcf7'),
  function: box(240, 120, '{ code }', '#fff'),
  event: box(240, 120, '🔔 order', '#ffe29a'),
  many: box(200, 60, 'λ', '#e8dcf7') + box(270, 140, 'λ', '#e8dcf7') + box(150, 160, 'λ', '#e8dcf7'),
  bill: box(240, 120, '⏱️ 🪙', '#d8f5c8'),
};

export const scene = (show, mascot) => `<svg class="stage" viewBox="0 0 380 240" role="img" aria-label="Your ${mascot} guide explains">
<circle cx="330" cy="40" r="24" fill="#ffd23f"/><path d="M0 215 Q190 190 380 215 V240 H0 Z" fill="#f4d58d"/>
${['lost', 'problem', 'busy', 'idle'].includes(show) ? '' : mascots[mascot]}${props[show] ?? ''}</svg>`;
