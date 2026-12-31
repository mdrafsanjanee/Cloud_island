import { say, stop } from './audio.js';
import { scene, mascots } from './scene.js';
import { shown } from './text.js';
import { guidedTerminal } from './guide.js';
import { prepare, run } from './terminal.js';

export function playZone(app, zone, { mark, home }) {
  story(0);

  function frame(body) {
    stop();
    app.innerHTML = `<h1>${zone.title}</h1>${body}`;
  }

  // Captions are always visible; the voice is an extra.
  function speak(text) {
    const stage = app.querySelector('.stage');
    say(text, zone.mascot, () => stage?.classList.add('talking'), () => stage?.classList.remove('talking'));
  }

  function story(i) {
    const beat = zone.story[i];
    frame(`${scene(beat.show, zone.mascot)}<p class="caption" aria-live="polite">${shown(beat.text)}</p>
      <div class="row"><button id="back" ${i ? '' : 'disabled'}>Back</button>
      <button id="replay">🔁 Hear again</button>
      <button id="next" class="primary">${i === zone.story.length - 1 ? 'Quiz time' : 'Next'}</button></div>`);
    speak(beat.text);
    app.querySelector('#back').onclick = () => story(i - 1);
    app.querySelector('#replay').onclick = () => speak(beat.text);
    app.querySelector('#next').onclick = () => {
      if (i < zone.story.length - 1) return story(i + 1);
      mark('story');
      quiz(0);
    };
  }

  function quiz(i) {
    const item = zone.quiz[i];
    frame(`<p class="caption">${shown(item.q)}</p><div class="choices">${item.options.map((o, n) => `<button data-n="${n}">${shown(o)}</button>`).join('')}</div>
      <p id="feedback" role="status"></p>`);
    speak(item.q);
    app.querySelectorAll('.choices button').forEach((button) => (button.onclick = () => {
      const feedback = app.querySelector('#feedback');
      if (Number(button.dataset.n) !== item.answer) {
        button.classList.add('wrong');
        feedback.textContent = 'Not yet. Try another!';
        return speak(feedback.textContent);
      }
      button.classList.add('right');
      app.querySelectorAll('.choices button').forEach((b) => (b.disabled = true));
      feedback.innerHTML = `${shown(item.why)} <button class="primary" id="next">Continue</button>`;
      speak(item.why);
      app.querySelector('#next').onclick = () => {
        if (i < zone.quiz.length - 1) return quiz(i + 1);
        mark('quiz');
        terminal();
      };
    }));
  }

  function terminal() {
    guidedTerminal(app, zone, {
      frame,
      speak,
      shown,
      finish() {
        mark('terminal');
        mark('badge');
        win();
      },
    });
  }

  function win() {
    const hasChallenges = Array.isArray(zone.challenges) && zone.challenges.length > 0;
    frame(`<svg class="stage" viewBox="0 0 380 240">${mascots[zone.mascot]}<text x="260" y="140" font-size="90" class="pop">${zone.badge}</text></svg>
      <p class="caption">${shown(zone.done)}</p>
      <div class="row">
        <button id="again">Play again</button>
        ${hasChallenges ? '<button id="challenge" class="primary">Try a challenge 🔧</button>' : ''}
        <button id="home2" class="${hasChallenges ? '' : 'primary'}">Back to the island</button>
      </div>`);
    speak(zone.done);
    app.querySelector('#again').onclick = () => story(0);
    app.querySelector('#home2').onclick = home;
    if (hasChallenges) {
      app.querySelector('#challenge').onclick = () => challenge(0);
    }
  }

  // Challenge flow: a troubleshooting task the learner types themselves.
  function challenge(i) {
    const ch = zone.challenges[i];
    const cloud = prepare(ch, zone.id);
    let attempts = 0;

    frame(`<h2 class="caption">Challenge: ${shown(ch.say)}</h2>
      <div class="challenge-scenario">
        <pre>${shown(ch.scenario)}</pre>
      </div>
      <p class="caption" id="ch-hint" hidden>${shown(ch.hint)}</p>
      <p id="ch-feedback" role="status" aria-live="polite"></p>
      <div class="term">
        <pre id="ch-log">Practice terminal. Type your fix below.\n</pre>
        <form id="ch-cmd"><span>$</span><input id="ch-line" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type your fix command"></form>
      </div>
      <div class="row">
        <button id="ch-hint-btn">💡 Hint</button>
        <button id="ch-replay">🔁 Hear again</button>
      </div>`);
    speak(ch.say);

    const $c = (s) => app.querySelector(s);
    $c('#ch-hint-btn').onclick = () => { $c('#ch-hint').hidden = false; speak(ch.hint); };
    $c('#ch-replay').onclick = () => speak(ch.say);

    $c('#ch-cmd').onsubmit = (e) => {
      e.preventDefault();
      const typed = $c('#ch-line').value.trim();
      $c('#ch-line').value = '';
      if (!typed) return;
      attempts += 1;
      const result = run(cloud, typed, zone.id);
      $c('#ch-log').append(`$ ${typed}\n${result.out}\n`);
      $c('#ch-log').scrollTop = $c('#ch-log').scrollHeight;

      if (result.event === ch.event) {
        // Correct — mark progress and show success
        mark('challenge');
        $c('#ch-feedback').textContent = `✅ Correct! ${shown(ch.fix ? 'Well done.' : '')}`;
        speak('Well done! You fixed it.');
        const isLast = i >= zone.challenges.length - 1;
        const nextBtn = document.createElement('button');
        nextBtn.className = 'primary';
        nextBtn.textContent = isLast ? 'Back to the island' : 'Next challenge';
        nextBtn.onclick = isLast ? home : () => challenge(i + 1);
        $c('#ch-feedback').append(' ', nextBtn);
      } else {
        const msg = result.ok
          ? 'That ran, but it did not solve the problem. Try again.'
          : `${result.out} Try again.`;
        $c('#ch-feedback').textContent = msg;
        if (attempts >= 2) $c('#ch-hint').hidden = false; // auto-reveal hint after 2 wrong tries
        speak(result.ok ? 'That ran but did not solve the problem.' : 'Something went wrong. Check the hint.');
      }
    };
  }
}
