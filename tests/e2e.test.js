/**
 * End-to-end simulation tests.
 *
 * These tests drive the game's logic layer (sim.js, terminal.js, progress.js)
 * the same way the UI does, without a browser. Each scenario covers the full
 * path a learner takes: zone tasks -> challenge -> capstone -> ticket -> surge
 * -> cleanup.
 *
 * DOM-dependent steps (zone story, quiz, Amplify animation timer) are verified
 * in manual / browser tests; the pure logic layer is covered here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloud, prepare, run } from '../src/terminal.js';
import {
  createAccount, createBucket, uploadObject, createRole, createTable,
  createFunction, verifyEmail, createAmplifyApp, advanceAmplifyBuild,
  invokeTicketHandler, runTrafficSurge,
  deleteResource, allResourceIds,
} from '../src/sim.js';
import { merge, save, load, clear } from '../src/progress.js';
import s3Zone from '../src/content/s3.js';
import iamZone from '../src/content/iam.js';
import ec2Zone from '../src/content/ec2.js';
import lambdaZone from '../src/content/lambda.js';

// ── Zone journeys ────────────────────────────────────────────────────────────

test('S3 zone: all guided tasks complete in order', () => {
  const cloud = createCloud();
  const events = [];
  for (const task of s3Zone.tasks) {
    const line = task.parts.map(([t]) => t.replace('{name}', 'rupali-village')).join(' ');
    const result = run(cloud, line, 's3');
    assert.ok(result.ok, `S3 task failed: ${result.out}`);
    assert.equal(result.event, task.event, `S3 task event mismatch: ${line}`);
    events.push(result.event);
  }
  assert.deepEqual(events, ['bucket', 'upload', 'list']);
});

test('IAM zone: all guided tasks complete in order', () => {
  const cloud = createCloud();
  const events = [];
  for (const task of iamZone.tasks) {
    const line = task.parts.map(([t]) => t).join(' ');
    const result = run(cloud, line, 'iam');
    assert.ok(result.ok, `IAM task failed: ${result.out}`);
    assert.equal(result.event, task.event, `IAM task event mismatch: ${line}`);
    events.push(result.event);
  }
  assert.deepEqual(events, ['user', 'attach', 'check']);
});

test('EC2 zone: all guided tasks complete in order', () => {
  const cloud = createCloud();
  const events = [];
  for (const task of ec2Zone.tasks) {
    const line = task.parts.map(([t]) => t).join(' ');
    const result = run(cloud, line, 'ec2');
    assert.ok(result.ok, `EC2 task failed: ${result.out}`);
    assert.equal(result.event, task.event, `EC2 task event mismatch: ${line}`);
    events.push(result.event);
  }
  assert.deepEqual(events, ['launch', 'describe', 'stop']);
});

test('Lambda zone: all guided tasks complete in order', () => {
  const cloud = createCloud();
  const events = [];
  for (const task of lambdaZone.tasks) {
    const line = task.parts.map(([t]) => t).join(' ');
    const result = run(cloud, line, 'lambda');
    assert.ok(result.ok, `Lambda task failed: ${result.out}`);
    assert.equal(result.event, task.event, `Lambda task event mismatch: ${line}`);
    events.push(result.event);
  }
  assert.deepEqual(events, ['create', 'invoke', 'functions']);
});

// ── Zone challenges ───────────────────────────────────────────────────────────

test('all zone challenges are solvable with game-prepared state', () => {
  for (const zone of [s3Zone, iamZone, ec2Zone, lambdaZone]) {
    for (const ch of zone.challenges) {
      const cloud = prepare(ch, zone.id);
      const result = run(cloud, ch.fix, zone.id);
      assert.equal(result.event, ch.event, `${zone.id}/${ch.id}: fix "${ch.fix}" did not fire event "${ch.event}"`);
    }
  }
});

test('zone challenge wrong answer does not complete the challenge', () => {
  const ch = iamZone.challenges[0];
  const cloud = prepare(ch, 'iam');
  // Try admin access (should be refused)
  const bad = run(cloud, 'aws iam attach-user-policy --user-name rina --policy-arn arn:aws:iam::aws:policy/AdministratorAccess', 'iam');
  assert.equal(bad.ok, false);
  assert.notEqual(bad.event, ch.event);
});

test('zone challenge hint is non-empty and contains no code to eval', () => {
  for (const zone of [s3Zone, iamZone, ec2Zone, lambdaZone]) {
    for (const ch of zone.challenges) {
      assert.ok(ch.hint.length > 0);
      assert.ok(!ch.hint.includes('eval('));
    }
  }
});

// ── Progress tracking ─────────────────────────────────────────────────────────

test('progress tracking: marks accumulate and merge correctly', () => {
  let progress = {};
  const mark = (zone, step) => {
    progress = merge(progress, { [zone]: { [step]: true } });
  };
  mark('s3', 'story');
  mark('s3', 'quiz');
  mark('s3', 'terminal');
  mark('s3', 'badge');
  mark('s3', 'challenge');
  assert.deepEqual(progress.s3, { story: true, quiz: true, terminal: true, badge: true, challenge: true });

  // Merge from second device
  const remote = { iam: { story: true, quiz: true } };
  const merged = merge(progress, remote);
  assert.ok(merged.s3.badge);
  assert.ok(merged.iam.story);
  assert.equal(merged._v, 1);
});

// ── Village Square full journey ───────────────────────────────────────────────

test('Village Square: full setup and ticket purchase succeeds', () => {
  const account = createAccount();

  // 1. Budget
  account.budget = 50;

  // 2. S3
  assert.ok(createBucket(account, 'festival-files-village').ok);
  ['index.html', 'app.js', 'styles.css'].forEach(f => uploadObject(account, 'festival-files-village', f));
  assert.equal(account.resources.s3Buckets['festival-files-village'].objects.length, 3);

  // 3. IAM — correct least-privilege role
  assert.ok(createRole(account, 'ticket-role', ['DynamoDBWrite', 'SESSend']).ok);

  // 4. DynamoDB
  assert.ok(createTable(account, 'festival-tickets', 'ticketId').ok);

  // 5. Lambda — requires IAM role to exist
  assert.ok(createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'festival-app.zip',
  }).ok);

  // 6. SES — sandbox: both sender AND recipient must be verified
  verifyEmail(account, account.email);
  verifyEmail(account, 'rina@village.example');

  // 7. Amplify
  createAmplifyApp(account, 'festival-website');
  advanceAmplifyBuild(account, 'festival-website'); // QUEUED->BUILDING
  advanceAmplifyBuild(account, 'festival-website'); // BUILDING->DEPLOYED
  assert.equal(account.resources.amplifyApps['festival-website'].status, 'DEPLOYED');

  // 8. Buy a ticket — full e2e
  const ticket = invokeTicketHandler(account, { name: 'Rina', email: 'rina@village.example' });
  assert.ok(ticket.ok, `Ticket failed: ${ticket.log.join(', ')}`);
  assert.ok(ticket.ticketId.startsWith('T-'));
  assert.equal(account.resources.dynamoTables['festival-tickets'].items.length, 1);
  assert.ok(ticket.log.some(l => l.includes('confirmation email sent')));
});

test('Village Square: order fails at correct stage when Lambda missing', () => {
  const account = createAccount();
  createRole(account, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createTable(account, 'festival-tickets', 'ticketId');
  // No Lambda function deployed
  const result = invokeTicketHandler(account, {});
  assert.equal(result.ok, false);
  assert.equal(result.stage, 'lambda');
});

test('Village Square: order fails at DynamoDB stage when table missing', () => {
  const account = createAccount();
  createRole(account, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'fn.zip',
  });
  // No DynamoDB table
  const result = invokeTicketHandler(account, {});
  assert.equal(result.ok, false);
  assert.equal(result.stage, 'dynamodb');
});

test('Village Square: SES skips email when only sender verified (sandbox rule)', () => {
  const account = createAccount();
  createRole(account, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createTable(account, 'festival-tickets', 'ticketId');
  createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'fn.zip',
  });
  verifyEmail(account, account.email); // sender only
  const result = invokeTicketHandler(account, { email: 'rina@village.example' });
  assert.ok(result.ok); // order still succeeds
  assert.ok(result.log.some(l => l.includes('recipient not verified')));
  assert.ok(!result.log.some(l => l.includes('confirmation email sent')));
});

// ── Traffic surge: both scenarios ────────────────────────────────────────────

test('Traffic surge: under-provisioned drops requests', () => {
  const account = createAccount();
  createRole(account, 'ticket-role', ['DynamoDBWrite']);
  createTable(account, 'festival-tickets', 'ticketId');
  createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'fn.zip',
  });
  const result = runTrafficSurge(account, { concurrency: 10, dynamoMode: 'provisioned' });
  assert.ok(result.ok);
  assert.equal(result.total, 5000);
  assert.ok(result.errors > 0, 'Under-provisioned should drop requests');
  assert.ok(result.processed < result.total);
});

test('Traffic surge: well-configured processes all requests', () => {
  const account = createAccount();
  createRole(account, 'ticket-role', ['DynamoDBWrite']);
  createTable(account, 'festival-tickets', 'ticketId');
  createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'fn.zip',
  });
  const result = runTrafficSurge(account, { concurrency: 100, dynamoMode: 'on-demand' });
  assert.ok(result.ok);
  assert.equal(result.processed, 5000);
  assert.equal(result.errors, 0);
  assert.ok(result.latency < 100);
});

// ── Cleanup with dependencies ─────────────────────────────────────────────────

test('Village Square: cleanup succeeds in correct order and leaves nothing', () => {
  const account = createAccount();
  createBucket(account, 'festival-files-village');
  createRole(account, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createTable(account, 'festival-tickets', 'ticketId');
  createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'fn.zip',
  });
  verifyEmail(account, 'test@village.example');
  createAmplifyApp(account, 'festival-website');

  // Correct deletion order
  const order = ['amplifyApps', 'lambdaFunctions', 'sesIdentities', 'dynamoTables', 'iamRoles', 's3Buckets'];
  for (const type of order) {
    for (const name of Object.keys(account.resources[type] || {})) {
      assert.ok(deleteResource(account, type, name).ok, `Failed to delete ${type}/${name}`);
    }
  }
  assert.equal(allResourceIds(account).length, 0);
});

test('Cleanup blocks wrong order and shows dependency error', () => {
  const account = createAccount();
  createRole(account, 'ticket-role', ['DynamoDBWrite']);
  createFunction(account, 'send-ticket', {
    runtime: 'nodejs24.x', handler: 'index.handler',
    role: 'ticket-role', zipFile: 'fn.zip',
  });
  // Try to delete IAM role before Lambda function
  const result = deleteResource(account, 'iamRoles', 'ticket-role');
  assert.equal(result.ok, false);
  assert.ok(result.error.includes('depends'));
});
