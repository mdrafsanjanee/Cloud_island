// A pretend AWS CLI. Nothing here touches a real AWS account.
const BUCKET_NAME = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;
const TAKEN = new Set(['village', 'photos', 'test', 'my-bucket']);

export const createCloud = () => ({ buckets: {}, users: {}, instances: {}, functions: {}, files: ['festival.jpg', 'notes.txt'] });

const bucketOf = (uri = '') => uri.startsWith('s3://') ? uri.slice(5).split('/')[0] : null;

const fail = (out) => ({ ok: false, out });
const done = (out, event) => ({ ok: true, out, event });
const READ_ONLY = 'arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess';

const flag = (args, name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

function iam(cloud, cmd, args) {
  const name = flag(args, '--user-name');
  if (!['create-user', 'attach-user-policy', 'list-attached-user-policies'].includes(cmd)) return fail('Unknown command. Type "help".');
  if (!name) return fail('Missing --user-name <name>');
  const user = Object.hasOwn(cloud.users, name) ? cloud.users[name] : undefined;
  if (cmd === 'create-user') {
    if (!/^[\w+=,.@-]{1,64}$/.test(name)) return fail('ValidationError: that user name has characters IAM does not allow.');
    if (user) return fail('EntityAlreadyExists');
    cloud.users[name] = [];
    return done(`User created: ${name}`, name === 'rina' ? 'user' : undefined);
  }
  if (!user) return fail('NoSuchEntity: create the user first.');
  if (cmd === 'attach-user-policy') {
    const arn = flag(args, '--policy-arn');
    if (arn?.endsWith('/AdministratorAccess')) return fail('Toru: "Too much power! Give only what the job needs."');
    if (arn !== READ_ONLY) return fail(`In this practice, use --policy-arn ${READ_ONLY}`);
    if (!user.includes(arn)) user.push(arn);
    return done('(a real attach prints nothing when it works)', name === 'rina' ? 'attach' : undefined);
  }
  return done(user.join('\n') || '(no policies yet)', name === 'rina' && user.length ? 'check' : undefined);
}

const SMALL = ['t3.micro', 't3.small'];

function ec2(cloud, cmd, args) {
  const list = Object.entries(cloud.instances);
  if (cmd === 'run-instances') {
    if (flag(args, '--image-id') !== 'ami-village') return fail('InvalidAMIID: in this practice use --image-id ami-village');
    const type = flag(args, '--instance-type');
    if (!SMALL.includes(type)) return fail('Bolt: "Start small! Use --instance-type t3.micro"');
    if (list.length >= 3) return fail('Bolt: "Three servers are enough for one village."');
    const id = `i-0abc000${list.length + 1}`;
    cloud.instances[id] = { type, state: 'running' };
    return done(`launched ${id} (${type})`, 'launch');
  }
  if (cmd === 'describe-instances') {
    if (!list.length) return done('(no instances yet)');
    return done(list.map(([id, i]) => `${id}  ${i.type}  ${i.state}`).join('\n'), 'describe');
  }
  if (cmd === 'stop-instances' || cmd === 'start-instances' || cmd === 'terminate-instances') {
    const id = flag(args, '--instance-ids');
    const item = Object.hasOwn(cloud.instances, id ?? '') ? cloud.instances[id] : undefined;
    if (!item) return fail('InvalidInstanceID: run "aws ec2 describe-instances" to find it.');
    if (item.state === 'terminated') return fail('IncorrectInstanceState: a terminated instance cannot come back.');
    item.state = { 'stop-instances': 'stopped', 'start-instances': 'running', 'terminate-instances': 'terminated' }[cmd];
    return done(`${id}: ${item.state}`, cmd === 'stop-instances' ? 'stop' : undefined);
  }
  return fail('Unknown command. Type "help".');
}

function lambda(cloud, cmd, args) {
  const name = flag(args, '--function-name');
  if (cmd === 'list-functions') {
    const names = Object.keys(cloud.functions);
    return done(names.join('\n') || '(no functions yet)', names.length ? 'functions' : undefined);
  }
  if (!['create-function', 'invoke'].includes(cmd)) return fail('Unknown command. Type "help".');
  if (!name) return fail('Missing --function-name <name>');
  const exists = Object.hasOwn(cloud.functions, name);
  if (cmd === 'create-function') {
    for (const needed of ['--runtime', '--handler', '--role', '--zip-file']) {
      if (!flag(args, needed)) return fail(`Missing ${needed}`);
    }
    if (exists) return fail('ResourceConflictException: that function already exists.');
    cloud.functions[name] = true;
    return done(`function created: ${name}`, 'create');
  }
  if (!exists) return fail('ResourceNotFoundException: create the function first.');
  if (!args.some((a) => a.endsWith('.json'))) return fail('Name a file for the answer, such as response.json');
  return done('{ "StatusCode": 200 }', 'invoke');
}

const HELP = {
  lambda: 'Try: aws lambda create-function, invoke, list-functions',
  s3: 'Try: ls, aws s3 mb, aws s3 cp, aws s3 ls, aws s3 rm',
  iam: 'Try: aws iam create-user, attach-user-policy, list-attached-user-policies',
  ec2: 'Try: aws ec2 run-instances, describe-instances, stop-instances, start-instances, terminate-instances',
};

export function prepare(challenge, zone) {
  const cloud = createCloud();
  for (const line of challenge.setup ?? []) run(cloud, line, zone);
  return cloud;
}

export function run(cloud, line, zone = 's3') {
  const [tool, service, cmd, ...args] = line.trim().split(/\s+/);
  if (tool === 'ls' && !service) return done(cloud.files.join('  '));
  if (tool === 'help') return done(HELP[zone]);
  if (tool !== 'aws') return fail(`command not found: ${tool || ''} (commands start with "aws")`);
  if (service !== zone) return fail(`This zone only practises "aws ${zone}".`);
  if (service === 'iam') return iam(cloud, cmd, args);
  if (service === 'ec2') return ec2(cloud, cmd, args);
  if (service === 'lambda') return lambda(cloud, cmd, args);

  if (cmd === 'mb') {
    const name = bucketOf(args[0]);
    if (!name) return fail('Usage: aws s3 mb s3://your-bucket-name');
    if (!BUCKET_NAME.test(name)) return fail('Invalid name: use 3-63 lowercase letters, numbers, dots or hyphens.');
    if (cloud.buckets[name] || TAKEN.has(name)) return fail('BucketAlreadyExists: pick a more unique name.');
    cloud.buckets[name] = [];
    return done(`make_bucket: ${name}`, 'bucket');
  }
  if (cmd === 'ls') {
    if (!args[0]) return done(Object.keys(cloud.buckets).join('\n') || '(no buckets yet)');
    const name = bucketOf(args[0]);
    if (!cloud.buckets[name]) return fail('NoSuchBucket');
    return done(cloud.buckets[name].join('\n') || '(empty bucket)', cloud.buckets[name].length ? 'list' : undefined);
  }
  if (cmd === 'cp') {
    const [file, target] = args;
    const name = bucketOf(target);
    if (!file || !name) return fail('Usage: aws s3 cp <file> s3://your-bucket-name/');
    if (!cloud.files.includes(file)) return fail(`The user-provided path ${file} does not exist. Type "ls".`);
    if (!cloud.buckets[name]) return fail('NoSuchBucket: create it first.');
    if (!cloud.buckets[name].includes(file)) cloud.buckets[name].push(file);
    return done(`upload: ./${file} to s3://${name}/${file}`, 'upload');
  }
  if (cmd === 'rm') {
    const name = bucketOf(args[0]);
    const key = args[0]?.slice(`s3://${name}/`.length);
    const i = cloud.buckets[name]?.indexOf(key) ?? -1;
    if (i < 0) return fail('No such object.');
    cloud.buckets[name].splice(i, 1);
    return done(`delete: s3://${name}/${key}`);
  }
  return fail('Unknown command. Type "help".');
}
