// src/sim.js -- Shared capstone simulation state. No real AWS calls ever made here.

// Deterministic ID counter per account
let _counter = 0;
const nextId = (prefix) => `${prefix}-${String(++_counter).padStart(4, '0')}`;

export function createAccount() {
  _counter = 0;
  const num = 1000 + (_counter % 9000); // deterministic
  return {
    _v: 1,
    id: `village-${num}`,
    email: `mayor${num}@village.example`,
    region: 'ap-south-1',
    budget: null,         // set by user
    spend: 0,
    resources: {
      s3Buckets: {},      // name -> { objects: [], private: true, createdAt }
      iamRoles: {},       // name -> { policies: [], createdAt }
      dynamoTables: {},   // name -> { partitionKey, items: [], status: 'ACTIVE', createdAt }
      lambdaFunctions: {},// name -> { runtime, handler, role, status: 'ACTIVE', invocations: 0, logs: [], createdAt }
      sesIdentities: {},  // address -> { verified: boolean, createdAt }
      amplifyApps: {},    // name -> { status: 'DEPLOYED'|'BUILDING'|'QUEUED', url, buildLog: [], createdAt }
    },
    events: [],           // { ts, type, detail }
    ticketCounter: 0,
  };
}

function addEvent(account, type, detail) {
  account.events.push({ ts: new Date().toISOString(), type, detail });
}

// S3
export function createBucket(account, name) {
  if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(name)) return { ok: false, error: 'Invalid bucket name: use 3-63 lowercase letters, numbers, dots or hyphens.' };
  if (account.resources.s3Buckets[name]) return { ok: false, error: 'BucketAlreadyExists: choose a different name.' };
  account.resources.s3Buckets[name] = { objects: [], private: true, createdAt: new Date().toISOString() };
  account.spend += 0.001;
  addEvent(account, 's3:CreateBucket', name);
  return { ok: true, name };
}

export function uploadObject(account, bucketName, key) {
  const bucket = account.resources.s3Buckets[bucketName];
  if (!bucket) return { ok: false, error: 'NoSuchBucket: create the bucket first.' };
  if (!bucket.objects.includes(key)) bucket.objects.push(key);
  account.spend += 0.0001;
  addEvent(account, 's3:PutObject', `${bucketName}/${key}`);
  return { ok: true, key };
}

// IAM
const ADMIN_ARNS = ['arn:aws:iam::aws:policy/AdministratorAccess', 'AdministratorAccess'];
export function createRole(account, name, policies = []) {
  if (policies.some(p => ADMIN_ARNS.some(a => p.includes(a)))) return { ok: false, error: 'Refused: AdministratorAccess is too broad. Use least-privilege policies only.' };
  if (account.resources.iamRoles[name]) return { ok: false, error: 'EntityAlreadyExists: that role already exists.' };
  account.resources.iamRoles[name] = { policies, createdAt: new Date().toISOString() };
  addEvent(account, 'iam:CreateRole', name);
  return { ok: true, name, arn: `arn:aws:iam::123456789012:role/${name}` };
}

// DynamoDB
export function createTable(account, name, partitionKey) {
  if (account.resources.dynamoTables[name]) return { ok: false, error: 'ResourceInUseException: table already exists.' };
  account.resources.dynamoTables[name] = { partitionKey, items: [], status: 'ACTIVE', createdAt: new Date().toISOString() };
  account.spend += 0.01;
  addEvent(account, 'dynamodb:CreateTable', name);
  return { ok: true, name, partitionKey };
}

// Lambda
export function createFunction(account, name, { runtime, handler, role, zipFile }) {
  if (!account.resources.iamRoles[role]) return { ok: false, error: `NoSuchEntity: role "${role}" does not exist. Create it in IAM first.` };
  if (account.resources.lambdaFunctions[name]) return { ok: false, error: 'ResourceConflictException: function already exists.' };
  account.resources.lambdaFunctions[name] = { runtime, handler, role, status: 'ACTIVE', invocations: 0, logs: [], createdAt: new Date().toISOString() };
  account.spend += 0.001;
  addEvent(account, 'lambda:CreateFunction', name);
  return { ok: true, name };
}

// SES
export function verifyEmail(account, address) {
  account.resources.sesIdentities[address] = { verified: true, createdAt: new Date().toISOString() };
  addEvent(account, 'ses:VerifyEmail', address);
  return { ok: true, address };
}

// Amplify build state machine — pure, no DOM, testable independently of UI timers.
// Valid transitions: QUEUED -> BUILDING -> DEPLOYED | FAILED
const AMPLIFY_TRANSITIONS = { QUEUED: 'BUILDING', BUILDING: 'DEPLOYED' };

export function advanceAmplifyBuild(account, name) {
  const app = account.resources.amplifyApps[name];
  if (!app) return { ok: false, error: 'App not found.' };
  if (app.status === 'DEPLOYED' || app.status === 'FAILED') return { ok: true, status: app.status, done: true };
  const next = AMPLIFY_TRANSITIONS[app.status];
  if (!next) return { ok: false, error: `No transition from ${app.status}.` };
  app.status = next;
  if (next === 'DEPLOYED') {
    app.buildLog.push('Deploy complete.');
    addEvent(account, 'amplify:Deploy', name);
  }
  return { ok: true, status: next, done: next === 'DEPLOYED' || next === 'FAILED' };
}

export function createAmplifyApp(account, name) {
  account.resources.amplifyApps[name] = {
    status: 'QUEUED',
    url: `https://${name}.village.example (practice)`,
    buildLog: ['Installing dependencies...', 'Building...'],
    createdAt: new Date().toISOString(),
  };
  account.spend += 0.05;
  addEvent(account, 'amplify:CreateApp', name);
  return { ok: true, name };
}

export function setAmplifyStatus(account, name, status) {
  if (!account.resources.amplifyApps[name]) return { ok: false, error: 'App not found.' };
  account.resources.amplifyApps[name].status = status;
  return { ok: true };
}

// Ticket purchase -- deterministic end-to-end flow
export function invokeTicketHandler(account, orderData = {}) {
  const log = [];
  const fn = account.resources.lambdaFunctions['send-ticket'];
  if (!fn) { log.push('❌ Lambda: send-ticket function not found. Deploy it first.'); return { ok: false, stage: 'lambda', log }; }

  const role = account.resources.iamRoles[fn.role];
  if (!role) { log.push('❌ IAM: execution role not found.'); return { ok: false, stage: 'iam', log }; }

  const hasDynamo = role.policies.some(p => p.includes('DynamoDB') || p.includes('dynamodb'));
  const hasSES = role.policies.some(p => p.includes('SES') || p.includes('ses') || p.includes('Email'));
  if (!hasDynamo) { log.push('❌ IAM: role lacks DynamoDB write permission. AccessDeniedException.'); return { ok: false, stage: 'iam', log }; }

  const table = account.resources.dynamoTables['festival-tickets'];
  if (!table) { log.push('❌ DynamoDB: table "festival-tickets" not found. Create it first.'); return { ok: false, stage: 'dynamodb', log }; }

  account.ticketCounter += 1;
  const ticketId = `T-${String(account.ticketCounter).padStart(4, '0')}`;
  const item = { ticketId, name: orderData.name || 'Villager', email: orderData.email || 'rina@village.example', ts: new Date().toISOString() };
  table.items.push(item);
  fn.invocations += 1;
  fn.logs.push(`INVOKE ticketId=${ticketId} status=200`);
  account.spend += 0.00001;
  log.push('✅ Lambda: send-ticket invoked');
  log.push('✅ IAM: permissions checked');
  log.push(`✅ DynamoDB: item written ticketId=${ticketId}`);
  addEvent(account, 'lambda:Invoke', `send-ticket ticketId=${ticketId}`);
  addEvent(account, 'dynamodb:PutItem', `festival-tickets ticketId=${ticketId}`);

  if (hasSES) {
    const identities = account.resources.sesIdentities;
    if (!identities[account.email]?.verified) {
      log.push('⚠️ SES: sender not verified. Email skipped (sandbox restriction).');
    } else if (!identities[item.email]?.verified) {
      log.push('⚠️ SES: recipient not verified. Email skipped (sandbox restriction).');
    } else {
      log.push(`✅ SES: confirmation email sent to ${item.email}`);
      addEvent(account, 'ses:SendEmail', `to=${item.email} ticketId=${ticketId}`);
    }
  } else {
    log.push('⚠️ SES: role lacks SES permission. Email skipped.');
  }

  return { ok: true, ticketId, item, log };
}

// Traffic surge simulation -- fully deterministic
export function runTrafficSurge(account, { concurrency = 10, dynamoMode = 'provisioned' } = {}) {
  const total = 5000;
  const fnActive = !!account.resources.lambdaFunctions['send-ticket'];
  const tableActive = !!account.resources.dynamoTables['festival-tickets'];
  if (!fnActive || !tableActive) return { ok: false, error: 'Set up Lambda and DynamoDB first.' };

  const maxPerSecond = concurrency * 10;
  const processed = Math.min(total, dynamoMode === 'on-demand' ? total : Math.floor(total * (concurrency / 100)));
  const errors = total - processed;
  const latency = dynamoMode === 'on-demand' ? 45 : 120 + Math.floor(5000 / concurrency);
  const throttled = dynamoMode === 'provisioned' ? Math.floor(errors * 0.6) : 0;
  const log = [
    `Total requests: ${total}`,
    `Lambda concurrency: ${concurrency}`,
    `DynamoDB mode: ${dynamoMode}`,
    `Processed: ${processed}`,
    `Errors/dropped: ${errors}`,
    `Throttled (DynamoDB): ${throttled}`,
    `Avg latency: ${latency}ms`,
  ];
  account.spend += processed * 0.000001;
  return { ok: true, total, processed, errors, throttled, latency, concurrency, dynamoMode, log };
}

// Dependency map
const DEPS = {
  lambdaFunctions: ['amplifyApps'],
  iamRoles: ['lambdaFunctions'],
  s3Buckets: ['amplifyApps'],
  dynamoTables: ['lambdaFunctions'],
  sesIdentities: [],
};

export function getDependencies(account, type, name) {
  const deps = DEPS[type] || [];
  const found = [];
  for (const depType of deps) {
    for (const [depName, depRes] of Object.entries(account.resources[depType] || {})) {
      // Lambda depends on IAM role
      if (depType === 'lambdaFunctions' && type === 'iamRoles' && depRes.role === name) found.push({ type: depType, name: depName });
      // Amplify depends on Lambda and S3
      if (depType === 'amplifyApps' && (type === 'lambdaFunctions' || type === 's3Buckets')) found.push({ type: depType, name: depName });
      // Lambda depends on DynamoDB table (conceptually)
      if (depType === 'lambdaFunctions' && type === 'dynamoTables') found.push({ type: depType, name: depName });
    }
  }
  return found;
}

export function deleteResource(account, type, name) {
  const deps = getDependencies(account, type, name);
  if (deps.length > 0) {
    const list = deps.map(d => `${d.type}/${d.name}`).join(', ');
    return { ok: false, error: `Cannot delete: ${list} still depends on this resource. Delete those first.` };
  }
  if (!account.resources[type] || !account.resources[type][name]) return { ok: false, error: 'Resource not found.' };
  delete account.resources[type][name];
  addEvent(account, `delete:${type}`, name);
  return { ok: true };
}

export function allResourceIds(account) {
  const out = [];
  for (const [type, map] of Object.entries(account.resources)) {
    for (const name of Object.keys(map)) out.push({ type, name });
  }
  return out;
}
