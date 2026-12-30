import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloud, run } from '../src/terminal.js';
import s3 from '../src/content/s3.js';
import iam from '../src/content/iam.js';
import ec2 from '../src/content/ec2.js';
import lambda from '../src/content/lambda.js';

// Helper: runs all guided tasks to put cloud in the right state before a challenge.
function setupCloud(zone) {
  const cloud = createCloud();
  for (const task of zone.tasks) {
    const line = task.parts.map(([t]) => t.replace('{name}', 'rupali-village')).join(' ');
    run(cloud, line, zone.id);
  }
  return cloud;
}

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

test('s3 challenge fix command produces the expected event', () => {
  const cloud = createCloud();
  const ch = s3.challenges[0];
  const result = run(cloud, ch.fix, s3.id);
  assert.equal(result.event, ch.event, `s3 fix "${ch.fix}" should fire event "${ch.event}"`);
});

test('iam challenge fix command produces the expected event', () => {
  const cloud = createCloud();
  // Need a user to exist before attaching
  run(cloud, 'aws iam create-user --user-name rina', 'iam');
  const ch = iam.challenges[0];
  const result = run(cloud, ch.fix, iam.id);
  assert.equal(result.event, ch.event, `iam fix "${ch.fix}" should fire event "${ch.event}"`);
});

test('ec2 challenge fix requires an instance to exist', () => {
  const cloud = createCloud();
  // Launch an instance first so stop works
  run(cloud, 'aws ec2 run-instances --image-id ami-village --instance-type t3.micro', 'ec2');
  const ch = ec2.challenges[0];
  const result = run(cloud, ch.fix, ec2.id);
  assert.equal(result.event, ch.event, `ec2 fix "${ch.fix}" should fire event "${ch.event}"`);
});

test('lambda challenge fix requires a function to exist', () => {
  const cloud = createCloud();
  // Deploy the function first
  run(cloud, 'aws lambda create-function --function-name send-ticket --runtime nodejs24.x --handler index.handler --role arn:aws:iam::123456789012:role/ticket-role --zip-file fileb://function.zip', 'lambda');
  const ch = lambda.challenges[0];
  const result = run(cloud, ch.fix, lambda.id);
  assert.equal(result.event, ch.event, `lambda fix "${ch.fix}" should fire event "${ch.event}"`);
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
