import { say, stop } from './audio.js';
import { mascots } from './scene.js';
import app from './content/village.js';
import { shown } from './text.js';

export function playFinale(root, { mark, home }) {
  const built = [];
  let step = 0;
  let line = '';
  let mascot = '';

  const $ = (s) => root.querySelector(s);
  const tell = (who, text) => {
    mascot = who;
    line = text;
    $('#face').innerHTML = mascots[who];
    $('#bubble').textContent = shown(text);
    say(text, who);
  };
  const button = (label, onClick, extra = '') => {
    const b = document.createElement('button');
    b.textContent = shown(label);
    b.className = extra;
    b.onclick = onClick;
    return b;
  };
  const panel = (...nodes) => $('#panel').replaceChildren(...nodes);
  const para = (text) => Object.assign(document.createElement('p'), { textContent: shown(text) });

  stop();
  root.innerHTML = `<h1>${app.title}</h1>
    <div class="guide"><svg id="face" class="stage" viewBox="0 0 210 230" aria-hidden="true"></svg>
      <div><p class="count" id="count">Practice cloud</p><p class="caption" id="bubble" aria-live="polite"></p><button id="replay">🔁 Hear again</button></div></div>
    <div class="console"><nav id="nav" aria-label="Practice services"></nav><section id="panel"></section></div>
    <ul id="built" class="built" aria-label="What you have built"></ul>`;
  $('#replay').onclick = () => say(line, mascot);
  $('#nav').replaceChildren(...app.services.map((name) => button(name, () => visit(name))));

  let target = null;
  function visit(name) {
    if (!target) return;
    if (name !== target) {
      $('#bubble').textContent = `That is ${name}. We need ${target} now: look for the glowing button.`;
      return;
    }
    const current = app.steps[step];
    target = null;
    glow();
    const note = para('');
    note.setAttribute('role', 'status');
    panel(para(current.ask), ...current.options.map(([label, ok, why]) => button(label, (e) => {
      tell(current.mascot, why);
      if (!ok) return e.currentTarget.classList.add('wrong');
      built.push(current.built);
      drawBuilt();
      step += 1;
      panel(para(`✅ Created: ${current.built}`), button('Continue', step < app.steps.length ? go : order, 'primary'));
    })), note);
    say(current.ask, current.mascot);
    $('#bubble').textContent = shown(current.ask);
    line = current.ask;
  }

  function glow() {
    root.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('glow', b.textContent === target));
  }

  function drawBuilt() {
    $('#built').replaceChildren(...built.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
  }

  function go() {
    const current = app.steps[step];
    target = current.service;
    $('#count').textContent = `Step ${step + 1} of ${app.steps.length}`;
    panel(para(`Find ${target} in the service menu.`));
    glow();
    tell(current.mascot, current.say);
  }

  function signup() {
    const id = Math.floor(1000 + Math.random() * 9000);
    const card = document.createElement('dl');
    card.innerHTML = `<dt>Account</dt><dd>village-${id}</dd><dt>Email</dt><dd>mayor${id}@village.example</dd>
      <dt>Password</dt><dd>practice-only</dd><dt>Payment</dt><dd>🪙 Village Coins (pretend)</dd>`;
    const download = Object.assign(document.createElement('a'), { href: '/festival-app.zip', download: 'festival-app.zip', textContent: '⬇️ Download the app files (zip)' });
    panel(card, download, button('Create practice account', go, 'primary'));
    tell(app.intro.mascot, app.intro.text);
  }

  function order() {
    $('#count').textContent = 'Test run';
    const track = document.createElement('ol');
    track.className = 'flow';
    track.replaceChildren(...app.flow.map((label) => Object.assign(document.createElement('li'), { textContent: label })));
    const next = button('Buy a ticket 🎟️', () => {
      next.disabled = true;
      [...track.children].forEach((li, i) => (li.style.animationDelay = `${i * 0.6}s`));
      track.classList.add('run');
      setTimeout(() => {
        if (!track.isConnected) return;
        const mail = para('📧 To: rina@village.example. Your festival ticket T-0001 is confirmed. See you there!');
        mail.className = 'mail';
        $('#panel').append(mail, button('Continue', surge, 'primary'));
      }, app.flow.length * 600);
    }, 'primary');
    panel(track, next);
    tell(app.order.mascot, app.order.text);
  }

  function surge() {
    $('#count').textContent = 'Festival day';
    panel(...app.surge.options.map(([label, ok, why]) => button(label, (e) => {
      tell(app.surge.mascot, why);
      if (!ok) return e.currentTarget.classList.add('wrong');
      panel(para('📈 All orders handled.'), button('Continue', cleanup, 'primary'));
    })));
    tell(app.surge.mascot, app.surge.text);
  }

  function cleanup() {
    $('#count').textContent = 'Clean up';
    const remove = () => {
      built.pop();
      drawBuilt();
      if (built.length) return;
      panel(para('🧹 Nothing left running.'), button('Get my trophy 🏆', win, 'primary'));
    };
    panel(button('Delete one resource 🗑️', remove));
    tell(app.cleanup.mascot, app.cleanup.text);
  }

  function win() {
    mark('badge');
    $('#count').textContent = 'Finished';
    panel(para('🏆 Village Cloud Hero'), button('Back to the island', home, 'primary'), button('Build it again', () => playFinale(root, { mark, home })));
    tell('wizard', app.done);
  }

  signup();
}
