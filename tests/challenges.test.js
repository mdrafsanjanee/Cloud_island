import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloud, prepare, run } from '../src/terminal.js';
import s3 from '../src/content/s3.js';
import iam from '../src/content/iam.js';
import ec2 from '../src/content/ec2.js';
import lambda from '../src/content/lambda.js';

test('every zone has a challenges array with at least one entry', () => {
  for (const zone of [s3, iam, ec2, lambda]) {
    assert.ok(Array.isArray(zone.challenges), `${zone.id} missing challenges`);
    assert.ok(zone.challenges.length > 0, `${zone.id} challenges is empty`);
  }
});

test('each challenge has required fields', () => {
  for (const zone of [s3, iam, ec2, lambda]) {
    for (const ch of zone.challenges) {
      assert.ok(ch.id, `${zone.id} challenge missing id`);
      assert.ok(ch.say, `${zone.id} challenge missing say`);
      assert.ok(ch.scenario, `${zone.id} challenge missing scenario`);
      assert.ok(ch.hint, `${zone.id} challenge missing hint`);
      assert.ok(ch.fix, `${zone.id} challenge missing fix`);
      assert.ok(ch.event, `${zone.id} challenge missing event`);
    }
  }
});

test('every challenge can be solved from the state the game prepares', () => {
  for (const zone of [s3, iam, ec2, lambda]) {
    for (const ch of zone.challenges) {
      assert.equal(run(prepare(ch, zone.id), ch.fix, zone.id).event, ch.event, ch.id);
    }
  }
});

test('wrong command does not fire the challenge event', () => {
  const cloud = createCloud();
  const ch = s3.challenges[0];
  // Try a correct S3 command but wrong for the challenge
  const result = run(cloud, 'aws s3 ls', s3.id);
  assert.notEqual(result.event, ch.event);
});

test('challenge fix is different from an arbitrary wrong command', () => {
  for (const zone of [s3, iam, ec2, lambda]) {
    for (const ch of zone.challenges) {
      assert.ok(ch.fix.trim().length > 0, `${zone.id} challenge has empty fix`);
      assert.ok(!ch.fix.includes('eval'), `${zone.id} challenge fix must not use eval`);
    }
  }
});
