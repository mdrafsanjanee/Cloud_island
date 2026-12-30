import { mascots } from './scene.js';
import { createCloud, run } from './terminal.js';

export const DEFAULT_NAME = 'rupali-village';

// The mascot builds each command with the player, one piece at a time.
export function guidedTerminal(app, zone, { frame, speak, shown, finish }) {
  const cloud = createCloud();
  let step = 0;
  let name = DEFAULT_NAME;

  frame(`<div class="guide"><svg class="stage" viewBox="0 0 210 230" aria-hidden="true">${mascots[zone.mascot]}</svg>
      <div><p class="count" id="count"></p><p class="caption" id="bubble" aria-live="polite"></p></div></div>
    <label id="naming" hidden>Name your bucket: <input id="name" maxlength="63" autocapitalize="off" spellcheck="false" value="${name}"></label>
    <div class="pieces" id="pieces"></div>
    <div class="row"><button id="replay">🔁 Hear again</button><button id="go" class="primary"></button></div>
    <div class="term"><pre id="log">Practice terminal. No real AWS account is used.\n</pre>
      <form id="cmd" hidden><span>$</span><input id="line" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command"></form></div>
    <p><button id="typing">⌨️ I want to type it myself</button></p>`);

  const $ = (s) => app.querySelector(s);
  let line = '';
  let shownPieces = 0;

  const tell = (text) => {
    line = text;
    $('#bubble').textContent = shown(text);
    speak(text);
  };
  const fill = (text) => text.replace('{name}', name);
  const task = () => zone.tasks[step];

  function draw() {
    $('#pieces').replaceChildren(...task().parts.slice(0, shownPieces).map(([text, why], i) => {
      const chip = document.createElement('button');
      chip.className = `piece c${i % 4}`;
      chip.textContent = fill(text);
      chip.onclick = () => tell(why);
      return chip;
    }));
    const total = task().parts.length;
    $('#go').textContent = shownPieces === 0 ? 'Show me how' : shownPieces < total ? 'Next piece ▶' : '▶ Run it';
  }

  function start() {
    shownPieces = 0;
    $('#count').textContent = `Task ${step + 1} of ${zone.tasks.length}`;
    $('#naming').hidden = !(step === 0 && task().parts.some(([t]) => t.includes('{name}')));
    $('#go').onclick = advance;
    draw();
    tell(task().say);
  }

  function advance() {
    if (shownPieces < task().parts.length) {
      shownPieces += 1;
      draw();
      return tell(task().parts[shownPieces - 1][1]);
    }
    execute(task().parts.map(([t]) => fill(t)).join(' '));
  }

  function execute(command) {
    const result = run(cloud, command, zone.id);
    $('#log').append(`$ ${command}\n${result.out}\n`);
    $('#log').scrollTop = $('#log').scrollHeight;
    if (result.event !== task().event) {
      if (!result.ok) {
        $('#bubble').textContent = `${result.out} Check it against the pieces and try again.`;
        speak('That did not work. Read the message, then try again.');
      }
      return;
    }
    // Remember the bucket the player really made, even if they typed it.
    if (result.event === 'bucket') name = Object.keys(cloud.buckets)[0];
    $('#naming').hidden = true;
    tell(task().after);
    const last = step === zone.tasks.length - 1;
    $('#go').textContent = last ? 'Get my badge 🎉' : 'Next task ▶';
    $('#go').onclick = () => {
      if (last) return finish();
      step += 1;
      start();
    };
  }

  $('#name').oninput = (e) => { name = e.target.value.trim(); draw(); };
  $('#replay').onclick = () => speak(line);
  $('#typing').onclick = () => {
    $('#cmd').hidden = false;
    $('#typing').hidden = true;
    shownPieces = task().parts.length;
    if ($('#go').textContent !== 'Next task ▶' && $('#go').textContent !== 'Get my badge 🎉') draw();
    $('#line').focus();
  };
  $('#cmd').onsubmit = (e) => {
    e.preventDefault();
    const typed = $('#line').value.trim();
    $('#line').value = '';
    if (typed && $('#go').onclick === advance) execute(typed);
  };
  start();
}
