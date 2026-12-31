import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAccount, createBucket, uploadObject, createRole, createTable,
  createFunction, verifyEmail, createAmplifyApp, advanceAmplifyBuild,
  invokeTicketHandler,
  runTrafficSurge, deleteResource, allResourceIds, getDependencies
} from '../src/sim.js';

test('createAccount returns correct shape', () => {
  const a = createAccount();
  assert.ok(a.id.startsWith('village-'));
  assert.ok(a.email.includes('@village.example'));
  assert.equal(a.region, 'ap-south-1');
  assert.deepEqual(a.resources.s3Buckets, {});
  assert.equal(a._v, 1);
});

test('createBucket succeeds and rejects duplicates', () => {
  const a = createAccount();
  const r1 = createBucket(a, 'my-festival-bucket');
  assert.ok(r1.ok);
  const r2 = createBucket(a, 'my-festival-bucket');
  assert.equal(r2.ok, false);
  assert.ok(r2.error.includes('BucketAlreadyExists'));
});

test('createBucket rejects invalid names', () => {
  const a = createAccount();
  assert.equal(createBucket(a, 'AB').ok, false);
  assert.equal(createBucket(a, 'MY_BUCKET').ok, false);
});

test('createRole refuses AdministratorAccess', () => {
  const a = createAccount();
  const r = createRole(a, 'bad-role', ['AdministratorAccess']);
  assert.equal(r.ok, false);
  assert.ok(r.error.includes('broad'));
});

test('createRole succeeds with least-privilege policies', () => {
  const a = createAccount();
  const r = createRole(a, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  assert.ok(r.ok);
  assert.ok(a.resources.iamRoles['ticket-role']);
});

test('createTable stores partition key', () => {
  const a = createAccount();
  createTable(a, 'festival-tickets', 'ticketId');
  assert.equal(a.resources.dynamoTables['festival-tickets'].partitionKey, 'ticketId');
});

test('createFunction requires role to exist', () => {
  const a = createAccount();
  const r = createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'nonexistent-role', zipFile: 'fn.zip' });
  assert.equal(r.ok, false);
  assert.ok(r.error.includes('role'));
});

test('invokeTicketHandler succeeds when all resources configured', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createTable(a, 'festival-tickets', 'ticketId');
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  const r = invokeTicketHandler(a, { name: 'Rina', email: 'rina@village.example' });
  assert.ok(r.ok);
  assert.ok(r.ticketId.startsWith('T-'));
  assert.equal(a.resources.dynamoTables['festival-tickets'].items.length, 1);
});

test('invokeTicketHandler fails without Lambda function', () => {
  const a = createAccount();
  const r = invokeTicketHandler(a, {});
  assert.equal(r.ok, false);
  assert.equal(r.stage, 'lambda');
});

test('invokeTicketHandler fails without DynamoDB table', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  const r = invokeTicketHandler(a, {});
  assert.equal(r.ok, false);
  assert.equal(r.stage, 'dynamodb');
});

test('invokeTicketHandler fails without DynamoDB permission', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['SESSend']); // no DynamoDB
  createTable(a, 'festival-tickets', 'ticketId');
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  const r = invokeTicketHandler(a, {});
  assert.equal(r.ok, false);
  assert.equal(r.stage, 'iam');
});

test('runTrafficSurge returns deterministic results', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['DynamoDBWrite']);
  createTable(a, 'festival-tickets', 'ticketId');
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  const r1 = runTrafficSurge(a, { concurrency: 100, dynamoMode: 'on-demand' });
  const r2 = runTrafficSurge(a, { concurrency: 100, dynamoMode: 'on-demand' });
  assert.equal(r1.processed, r2.processed);
  assert.equal(r1.total, 5000);
  assert.ok(r1.processed > r1.errors);
});

test('deleteResource warns on dependency', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['DynamoDBWrite']);
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  const r = deleteResource(a, 'iamRoles', 'ticket-role');
  assert.equal(r.ok, false);
  assert.ok(r.error.includes('depends'));
});

test('deleteResource succeeds in correct order', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['DynamoDBWrite']);
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  assert.ok(deleteResource(a, 'lambdaFunctions', 'send-ticket').ok);
  assert.ok(deleteResource(a, 'iamRoles', 'ticket-role').ok);
  assert.equal(allResourceIds(a).length, 0);
});

test('full cleanup leaves no resources', () => {
  const a = createAccount();
  createBucket(a, 'test-bucket');
  createRole(a, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createTable(a, 'festival-tickets', 'ticketId');
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  verifyEmail(a, 'test@village.example');
  createAmplifyApp(a, 'festival-website');
  const deleteOrder = ['amplifyApps','lambdaFunctions','sesIdentities','dynamoTables','iamRoles','s3Buckets'];
  for (const type of deleteOrder) {
    for (const name of Object.keys(a.resources[type] || {})) deleteResource(a, type, name);
  }
  assert.equal(allResourceIds(a).length, 0);
});

test('advanceAmplifyBuild transitions QUEUED->BUILDING->DEPLOYED', () => {
  const a = createAccount();
  createAmplifyApp(a, 'my-app');
  assert.equal(a.resources.amplifyApps['my-app'].status, 'QUEUED');
  const r1 = advanceAmplifyBuild(a, 'my-app');
  assert.ok(r1.ok);
  assert.equal(r1.status, 'BUILDING');
  assert.equal(r1.done, false);
  const r2 = advanceAmplifyBuild(a, 'my-app');
  assert.ok(r2.ok);
  assert.equal(r2.status, 'DEPLOYED');
  assert.equal(r2.done, true);
});

test('advanceAmplifyBuild on DEPLOYED is idempotent', () => {
  const a = createAccount();
  createAmplifyApp(a, 'my-app');
  advanceAmplifyBuild(a, 'my-app'); // QUEUED->BUILDING
  advanceAmplifyBuild(a, 'my-app'); // BUILDING->DEPLOYED
  const r = advanceAmplifyBuild(a, 'my-app'); // already DEPLOYED
  assert.ok(r.ok);
  assert.equal(r.status, 'DEPLOYED');
  assert.equal(r.done, true);
});

test('advanceAmplifyBuild fails for missing app', () => {
  const a = createAccount();
  const r = advanceAmplifyBuild(a, 'no-such-app');
  assert.equal(r.ok, false);
});

test('the SES sandbox needs sender and recipient verified', () => {
  const a = createAccount();
  createRole(a, 'ticket-role', ['DynamoDBWrite', 'SESSend']);
  createTable(a, 'festival-tickets', 'ticketId');
  createFunction(a, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'fn.zip' });
  const sent = () => invokeTicketHandler(a, {}).log.some((line) => line.includes('confirmation email sent'));
  verifyEmail(a, a.email);
  assert.equal(sent(), false);
  verifyEmail(a, 'rina@village.example');
  assert.equal(sent(), true);
});
