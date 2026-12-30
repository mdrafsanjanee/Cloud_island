import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloud, run } from '../src/terminal.js';
import { merge } from '../src/progress.js';

test('the three tasks can be completed', () => {
  const cloud = createCloud();
  assert.equal(run(cloud, 'aws s3 mb s3://rupali-village').event, 'bucket');
  assert.equal(run(cloud, 'aws s3 cp festival.jpg s3://rupali-village/').event, 'upload');
  assert.equal(run(cloud, 'aws s3 ls s3://rupali-village').event, 'list');
});

test('mistakes are rejected', () => {
  const cloud = createCloud();
  for (const bad of ['aws s3 mb s3://AB', 'aws s3 mb s3://village', 'aws s3 cp festival.jpg s3://nope/', 'sudo rm', 'aws ec2 ls']) {
    assert.equal(run(cloud, bad).ok, false, bad);
  }
});

test('IAM tasks work and administrator access is refused', () => {
  const cloud = createCloud();
  const go = (line) => run(cloud, line, 'iam');
  assert.equal(go('aws iam create-user --user-name rina').event, 'user');
  assert.equal(go('aws iam attach-user-policy --user-name rina --policy-arn arn:aws:iam::aws:policy/AdministratorAccess').ok, false);
  assert.equal(go('aws iam attach-user-policy --user-name rina --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess').event, 'attach');
  assert.equal(go('aws iam list-attached-user-policies --user-name rina').event, 'check');
});

test('EC2 tasks work and big servers are refused', () => {
  const cloud = createCloud();
  const go = (line) => run(cloud, line, 'ec2');
  assert.equal(go('aws ec2 run-instances --image-id ami-village --instance-type m5.24xlarge').ok, false);
  assert.equal(go('aws ec2 describe-instances').event, undefined);
  assert.equal(go('aws ec2 run-instances --image-id ami-village --instance-type t3.micro').event, 'launch');
  assert.equal(go('aws ec2 describe-instances').event, 'describe');
  assert.equal(go('aws ec2 stop-instances --instance-ids i-0abc0001').event, 'stop');
  go('aws ec2 terminate-instances --instance-ids i-0abc0001');
  assert.equal(go('aws ec2 start-instances --instance-ids i-0abc0001').ok, false);
});

test('every command the mascot builds really works', async () => {
  for (const id of ['s3', 'iam', 'ec2', 'lambda']) {
    const { default: zone } = await import(`../src/content/${id}.js`);
    const cloud = createCloud();
    for (const task of zone.tasks) {
      const line = task.parts.map(([text]) => text.replace('{name}', 'rupali-village')).join(' ');
      assert.equal(run(cloud, line, id).event, task.event, line);
    }
  }
});

test('progress from two devices is combined', () => {
  assert.deepEqual(merge({ s3: { story: true } }, { s3: { quiz: true } }), { s3: { story: true, quiz: true }, _v: 1 });
});
