// Records every line with Amazon Polly into public/voice/. Needs "aws login" first.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { voiceFile } from '../src/voice-id.js';
import s3 from '../src/content/s3.js';
import iam from '../src/content/iam.js';
import ec2 from '../src/content/ec2.js';
import lambda from '../src/content/lambda.js';
import village from '../src/content/village.js';

const VOICES = { pelican: 'Ruth', turtle: 'Matthew', robot: 'Justin', wizard: 'Stephen' };
const folder = new URL('../public/voice/', import.meta.url);
mkdirSync(folder, { recursive: true });

const zoneLines = (zone) => [
    ...zone.story.map((b) => b.text),
    ...zone.quiz.flatMap((q) => [q.q, q.why]),
    ...zone.tasks.flatMap((t) => [t.say, ...t.parts.map((p) => p[1]), t.after]),
    'Not yet. Try another!',
    'That did not work. Read the message, then try again.',
    zone.done,
].map((text) => [zone.mascot, text]);

const villageLines = [
  village.intro, village.order, village.cleanup, village.surge, { mascot: 'wizard', text: village.done },
  ...village.steps.flatMap((s) => [s.say, s.ask, ...s.options.map((o) => o[2])].map((text) => ({ mascot: s.mascot, text }))),
  ...village.surge.options.map((o) => ({ mascot: village.surge.mascot, text: o[2] })),
].map(({ mascot, text }) => [mascot, text]);

const made = new Set();
for (const [mascot, text] of [...[s3, iam, ec2, lambda].flatMap(zoneLines), ...villageLines]) {
  const name = voiceFile(mascot, text);
  const path = new URL(name, folder);
  if (!existsSync(path)) {
      execFileSync('aws', ['polly', 'synthesize-speech', '--region', 'us-east-1', '--engine', 'neural',
        '--voice-id', VOICES[mascot], '--output-format', 'mp3', '--text', text, fileURLToPath(path)],
      { stdio: ['ignore', 'ignore', 'inherit'] });
      console.log('recorded', name);
    }
  made.add(name);
}
writeFileSync(new URL('manifest.json', folder), JSON.stringify([...made]));
console.log(`${made.size} lines ready in public/voice/`);
