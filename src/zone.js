import { say, stop } from './audio.js';
import { scene, mascots } from './scene.js';
import { shown } from './text.js';
import { guidedTerminal } from './guide.js';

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
    frame(`<svg class="stage" viewBox="0 0 380 240">${mascots[zone.mascot]}<text x="260" y="140" font-size="90" class="pop">${zone.badge}</text></svg>
      <p class="caption">${shown(zone.done)}</p>
      <div class="row"><button id="again">Play again</button><button id="home2" class="primary">Back to the island</button></div>`);
    speak(zone.done);
    app.querySelector('#again').onclick = () => story(0);
    app.querySelector('#home2').onclick = home;
  }
}
