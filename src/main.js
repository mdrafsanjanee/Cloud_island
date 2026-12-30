import * as progressStore from './progress.js';
import * as cloud from './cloud.js';
import { setMuted, setVoice, stop, voices } from './audio.js';
import { renderMap } from './map.js';
import { playZone } from './zone.js';
import s3 from './content/s3.js';
import iam from './content/iam.js';
import ec2 from './content/ec2.js';
import lambda from './content/lambda.js';
import village from './content/village.js';
import { playFinale } from './finale.js';

const zones = { s3, iam, ec2, lambda, app: village };
const $ = (s) => document.querySelector(s);
let progress = progressStore.load();
let user = null;

const badges = () => ($('#badges').textContent = Object.keys(zones).filter((id) => progress[id]?.badge).map((id) => zones[id].badge).join(' '));

function home() {
  stop();
  badges();
  renderMap($('#app'), progress, open);
}

function open(id) {
  const play = id === 'app' ? (el, _, actions) => playFinale(el, actions) : playZone;
  play($('#app'), zones[id], {
    home,
    mark(step) {
      progress = progressStore.merge(progress, { [id]: { [step]: true } });
      progressStore.save(progress);
      badges();
      if (user) cloud.push(progress);
    },
  });
}

async function sync() {
  user = await cloud.currentUser();
  $('#account').textContent = user ? 'Sign out' : 'Save progress';
  if (!user) return;
  try {
    progress = progressStore.merge(progress, await cloud.pull());
    progressStore.save(progress);
    await cloud.push(progress);
  } catch (e) {
    console.warn('Sync failed:', e.message);
  }
}

$('#home').onclick = home;
$('#mute').onclick = (e) => {
  const muted = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', muted);
  e.currentTarget.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
  setMuted(muted);
};

function listVoices() {
  const select = $('#voice');
  select.replaceChildren(...voices().map((v) => new Option(v.name, v.name)));
  select.hidden = !select.length;
}
globalThis.speechSynthesis?.addEventListener('voiceschanged', listVoices);
listVoices();
$('#voice').onchange = (e) => setVoice(e.target.value);

$('#account').hidden = !cloud.enabled;
$('#account').onclick = async () => {
  if (!user) return $('#auth').showModal();
  await cloud.signOut();
  progressStore.clear(); // don't leave one player's progress for the next
  progress = {};
  user = null;
  $('#account').textContent = 'Save progress';
  home();
};

$('#authForm').onsubmit = async (e) => {
  const mode = e.submitter.value;
  if (mode === 'cancel') return;
  e.preventDefault();
  const form = new FormData(e.target);
  $('#authError').textContent = '';
  try {
    await cloud.signIn(mode, form.get('email'), form.get('password'));
    await sync();
    $('#auth').close();
    e.target.reset();
    home();
  } catch (error) {
    $('#authError').textContent = error.message;
  }
};

matchMedia('(max-width: 560px)').addEventListener('change', () => { if ($('.island')) home(); });
home();
if (cloud.enabled) sync().then(badges);
