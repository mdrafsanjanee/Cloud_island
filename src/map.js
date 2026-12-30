// wide = [x, y] on an 800x600 map, tall = [x, y] on a 400x720 map for phones.
const zones = [
  { id: 's3', name: 'Pelican Warehouse', service: 'S3', wide: [200, 390], tall: [118, 215], ready: true },
  { id: 'iam', name: 'Gatehouse', service: 'IAM', wide: [215, 180], tall: [282, 120], ready: true },
  { id: 'ec2', name: 'Robot Workshop', service: 'EC2', wide: [440, 125], tall: [278, 315], ready: true },
  { id: 'lambda', name: 'Magic Mill', service: 'Lambda', wide: [625, 235], tall: [118, 425], ready: true },
  { id: 'app', name: 'Village Square', service: 'Build your app', wide: [490, 420], tall: [262, 560], ready: true },
];

const ink = 'stroke="#16324f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const house = (wall, roof) => `<path d="M18 40 H82 V78 H18 Z" fill="${wall}" ${ink}/><path d="M8 42 L50 10 L92 42 Z" fill="${roof}" ${ink}/>`;
const door = (x = 42) => `<path d="M${x} 78 V62 q8 -12 16 0 V78 Z" fill="#8a5a3b" ${ink}/>`;

const art = {
  s3: house('#ffe29a', '#e8684a') + door() + `<path d="M66 56 H90 L87 78 H69 Z" fill="#5bc0de" ${ink}/>`,
  iam: `<path d="M14 30 H30 V78 H14 Z M70 30 H86 V78 H70 Z" fill="#cfd8e3" ${ink}/><path d="M30 42 H70 V78 H60 V62 q-10 -14 -20 0 V78 H30 Z" fill="#e3e9f1" ${ink}/><path d="M10 30 L22 12 L34 30 Z M66 30 L78 12 L90 30 Z" fill="#7b5ea7" ${ink}/>`,
  ec2: house('#b9e3f0', '#4a6fa5') + door(24) + `<circle cx="66" cy="60" r="11" fill="#cfd8e3" ${ink}/><circle cx="66" cy="60" r="3" fill="#16324f"/><path d="M68 24 V8 H80 V33" fill="#cfd8e3" ${ink}/>`,
  lambda: `<path d="M32 78 L38 30 H62 L68 78 Z" fill="#fff4d6" ${ink}/><path d="M34 32 L50 14 L66 32 Z" fill="#7b5ea7" ${ink}/>${door()}<g class="sails"><path d="M50 36 L20 14 M50 36 L80 14 M50 36 L20 62 M50 36 L80 62" fill="none" ${ink}/></g><circle cx="50" cy="36" r="5" fill="#ffb627" ${ink}/>`,
  app: `<ellipse cx="50" cy="68" rx="42" ry="12" fill="#e9d9b6" ${ink}/><path d="M28 34 V68 M72 34 V68" fill="none" ${ink}/><path d="M18 36 Q50 2 82 36 Z" fill="#e8684a" ${ink}/><path d="M38 52 H62 V68 H38 Z" fill="#ffe29a" ${ink}/>`,
};

const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V22" ${ink}/><circle cy="-8" r="17" fill="#4fae5a" ${ink}/></g>`;

const coast = {
  wide: 'M120 120 C230 20 390 60 470 45 C620 20 750 130 740 260 C790 380 700 520 560 525 C440 580 300 520 200 535 C70 525 30 420 75 320 C25 230 50 160 120 120 Z',
  tall: 'M90 60 C190 10 370 40 370 150 C395 260 340 300 375 410 C400 530 385 650 270 665 C170 705 40 660 40 540 C5 440 60 380 30 280 C5 170 25 90 90 60 Z',
};

function land(layout) {
  const tall = layout === 'tall';
  const road = ['s3', 'iam', 'ec2', 'lambda', 'app'].map((id) => zones.find((z) => z.id === id)[layout]);
  const path = road.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y + 25}`).join(' ');
  const trees = tall
    ? [[75, 110], [190, 85], [330, 215], [70, 320], [185, 330], [325, 440], [85, 560], [140, 625]]
    : [[105, 250], [130, 470], [320, 110], [340, 330], [375, 460], [600, 110], [690, 360], [620, 470]];
  const waves = tall ? [[25, 30], [340, 30], [20, 700], [340, 700]] : [[45, 50], [700, 60], [40, 565], [720, 540], [380, 570]];
  return `<svg viewBox="${tall ? '0 0 400 720' : '0 0 800 600'}" aria-hidden="true">
    ${waves.map(([x, y]) => `<path class="wave" d="M${x} ${y} q12 -10 24 0 t24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <path d="${coast[layout]}" fill="#2f9dbd" transform="translate(0 16)"/>
    <path d="${coast[layout]}" fill="#8fd46a" stroke="#f4d58d" stroke-width="22"/>
    <path d="${path}" fill="none" stroke="#e9c98a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${path}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>
    ${trees.map(([x, y], i) => tree(x, y, i % 2 ? 0.8 : 1)).join('')}
  </svg>`;
}

export function renderMap(app, progress, open) {
  const layout = matchMedia('(max-width: 560px)').matches ? 'tall' : 'wide';
  const [w, h] = layout === 'tall' ? [400, 720] : [800, 600];
  app.innerHTML = `<h1>Help the village move to the cloud</h1>
  <div class="island ${layout}">${land(layout)}${zones.map((z) => `
    <button class="zone" style="left:${(z[layout][0] / w) * 100}%;top:${(z[layout][1] / h) * 100}%" data-id="${z.id}" ${z.ready ? '' : 'disabled'}>
      <svg viewBox="0 0 100 86" aria-hidden="true">${art[z.id]}</svg>
      <span class="sign"><strong>${progress[z.id]?.badge ? '⭐ ' : ''}${z.name}</strong><small>${z.service}${z.ready ? '' : ' · soon'}</small></span>
    </button>`).join('')}
  </div>`;
  app.querySelectorAll('.zone:not(:disabled)').forEach((b) => (b.onclick = () => open(b.dataset.id)));
}
