import { say, stop } from './audio.js';
import { mascots } from './scene.js';
import { shown } from './text.js';
import {
  createAccount, createBucket, uploadObject, createRole, createTable,
  createFunction, verifyEmail, createAmplifyApp, advanceAmplifyBuild,
  invokeTicketHandler, runTrafficSurge, deleteResource, allResourceIds, getDependencies
} from './sim.js';

export function playFinale(root, { mark, home }) {
  let account = null;
  let currentMascot = 'turtle';
  let currentLine = '';

  const $ = (s) => root.querySelector(s);

  const tell = (who, text) => {
    currentMascot = who; currentLine = text;
    const face = $('#face');
    if (face) face.innerHTML = mascots[who];
    const bubble = $('#bubble');
    if (bubble) bubble.textContent = shown(text);
    say(text, who);
  };

  const btn = (label, onClick, cls = '') => {
    const b = document.createElement('button');
    b.textContent = shown(label);
    b.className = cls;
    b.onclick = onClick;
    return b;
  };

  const p = (text) => {
    const el = document.createElement('p');
    el.textContent = shown(text);
    return el;
  };

  // Filter out null/undefined before passing to replaceChildren
  const panel = (...nodes) => {
    const sec = $('#panel');
    if (sec) sec.replaceChildren(...nodes.filter(Boolean));
  };

  const setCount = (text) => {
    const el = $('#count');
    if (el) el.textContent = text;
    root.querySelectorAll('#nav button').forEach((b) => b.toggleAttribute('aria-current', text.endsWith(`-- ${b.dataset.service}`)));
  };

  stop();
  root.innerHTML = `
    <div class="practice-banner" role="note">Practice Environment -- No real AWS account or charges</div>
    <h1>Village Square: build the ticket app</h1>
    <div class="guide">
      <svg id="face" class="stage" viewBox="0 0 210 230" aria-hidden="true"></svg>
      <div>
        <p class="count" id="count">Getting started</p>
        <p class="caption" id="bubble" aria-live="polite"></p>
        <button id="replay">🔁 Hear again</button>
      </div>
    </div>
    <nav id="nav" aria-label="AWS services"></nav>
    <section id="panel" aria-live="polite"></section>`;

  $('#replay').onclick = () => say(currentLine, currentMascot);

  function setupNav(enabledServices) {
    const services = ['Billing','S3','IAM','DynamoDB','Lambda','SES','Amplify'];
    const navBtns = services.map(name => {
      const b = btn(name, () => visitService(name));
      b.disabled = !enabledServices.includes(name);
      b.dataset.service = name;
      return b;
    });
    $('#nav').replaceChildren(...navBtns);
  }

  function visitService(name) {
    const map = { Billing: showBilling, S3: showS3, IAM: showIAM, DynamoDB: showDynamoDB, Lambda: showLambda, SES: showSES, Amplify: showAmplify };
    if (map[name]) map[name]();
  }

  function showBilling() {
    setCount('Step 1 -- Billing');
    tell('turtle', 'Before building anything, set a spending alert. It warns you but does not stop spending automatically.');
    const budgets = [10, 50, 100];
    panel(
      p('Set a practice budget (Village Coins):'),
      ...budgets.map(amount => btn(`${amount} VC`, () => {
        account.budget = amount;
        panel(
          p(`\u2705 Budget alert set: ${amount} Village Coins. You will get a warning if spend approaches this.`),
          p('Remember: a budget alert warns you. It does not stop AWS from charging.'),
          btn('Continue to S3 ->', showS3, 'primary')
        );
        tell('turtle', 'Good. A budget alert is your early warning system. Now let us store the app files.');
      }))
    );
  }

  function showS3() {
    setCount('Step 2 -- S3');
    tell('pelican', 'The app files need a home in S3. Create a private bucket.');
    const existing = Object.keys(account.resources.s3Buckets);
    if (existing.length > 0) {
      const bucket = existing[0];
      const objs = account.resources.s3Buckets[bucket].objects;
      panel(
        p(`Bucket: ${bucket} (private)`),
        p(`Objects: ${objs.length > 0 ? objs.join(', ') : '(empty)'}`),
        objs.length < 3 ? btn('Upload app files', () => {
          ['index.html','app.js','styles.css'].forEach(f => uploadObject(account, bucket, f));
          showS3();
        }, 'primary') : null,
        btn('Continue to IAM ->', showIAM, 'primary')
      );
      return;
    }
    const input = document.createElement('input');
    input.type = 'text'; input.placeholder = 'festival-files-your-name'; input.maxLength = 63;
    input.setAttribute('aria-label', 'Bucket name');
    const feedback = p('');
    feedback.setAttribute('role', 'status');
    panel(
      p('Enter a bucket name (lowercase letters, numbers, hyphens):'),
      input, feedback,
      btn('Create bucket', () => {
        const result = createBucket(account, input.value.trim());
        if (!result.ok) { feedback.textContent = result.error; return; }
        tell('pelican', 'Bucket created and private. Now upload the festival app files.');
        showS3();
      }, 'primary')
    );
  }

  function showIAM() {
    setCount('Step 3 -- IAM');
    tell('turtle', 'The Lambda function needs a role. Give it only the permissions it needs.');
    if (account.resources.iamRoles['ticket-role']) {
      const role = account.resources.iamRoles['ticket-role'];
      panel(
        p('Role: ticket-role'),
        p('Permissions: ' + role.policies.join(', ')),
        btn('Continue to DynamoDB ->', showDynamoDB, 'primary')
      );
      return;
    }
    const options = [
      { label: 'AdministratorAccess (all permissions)', policies: ['AdministratorAccess'], ok: false, why: 'Too broad. If the function has a bug, it could damage everything.' },
      { label: 'DynamoDB write + SES send (least privilege)', policies: ['DynamoDBWrite','SESSend'], ok: true, why: 'Only what ticket processing needs. Least privilege limits blast radius.' },
      { label: 'S3 full access only', policies: ['S3FullAccess'], ok: false, why: 'The function needs DynamoDB and SES, not S3.' },
    ];
    const feedback = p('');
    feedback.setAttribute('role', 'status');
    panel(
      p('What permissions should the ticket-role have?'),
      ...options.map(opt => btn(opt.label, () => {
        const result = createRole(account, 'ticket-role', opt.policies);
        if (!result.ok) { feedback.textContent = result.error; tell('turtle', opt.why); return; }
        if (!opt.ok) { feedback.textContent = opt.why; tell('turtle', opt.why); delete account.resources.iamRoles['ticket-role']; return; }
        tell('turtle', opt.why);
        panel(
          p('\u2705 Role: ticket-role'),
          p('Effective permissions: Can write DynamoDB items and send SES emails. Cannot read S3 or manage IAM.'),
          btn('Continue to DynamoDB ->', showDynamoDB, 'primary')
        );
      })),
      feedback
    );
  }

  function showDynamoDB() {
    setCount('Step 4 -- DynamoDB');
    tell('robot', 'Create the orders table. The partition key identifies each ticket uniquely.');
    if (account.resources.dynamoTables['festival-tickets']) {
      const table = account.resources.dynamoTables['festival-tickets'];
      panel(
        p(`Table: festival-tickets | Status: ${table.status}`),
        p(`Partition key: ${table.partitionKey}`),
        p(`Items: ${table.items.length}`),
        table.items.length > 0 ? p(`Latest: ticketId=${table.items[table.items.length-1].ticketId}`) : null,
        btn('Continue to Lambda ->', showLambda, 'primary')
      );
      return;
    }
    const keys = [
      { label: 'ticketId -- unique per order', key: 'ticketId', ok: true, why: 'Each ticket has its own ID. Orders spread evenly across DynamoDB partitions.' },
      { label: 'villageName -- same for every order', key: 'villageName', ok: false, why: 'Every order has the same village, so they all land on one partition. That is a hot partition problem.' },
    ];
    panel(
      p('Table name: festival-tickets. Choose the partition key:'),
      ...keys.map(opt => btn(opt.label, () => {
        tell('robot', opt.why);
        if (!opt.ok) return;
        createTable(account, 'festival-tickets', opt.key);
        panel(
          p('\u2705 Table: festival-tickets | Status: ACTIVE'),
          p('Partition key: ticketId'),
          btn('Continue to Lambda ->', showLambda, 'primary')
        );
      }))
    );
  }

  function showLambda() {
    setCount('Step 5 -- Lambda');
    tell('wizard', 'Deploy the ticket handler. It runs only when an order arrives -- no idle server costs.');
    if (account.resources.lambdaFunctions['send-ticket']) {
      const fn = account.resources.lambdaFunctions['send-ticket'];
      panel(
        p(`Function: send-ticket | Status: ${fn.status}`),
        p(`Runtime: ${fn.runtime} | Role: ${fn.role}`),
        p(`Invocations: ${fn.invocations}`),
        fn.logs.length ? p('Last log: ' + fn.logs[fn.logs.length-1]) : null,
        btn('Test invoke', () => {
          const result = invokeTicketHandler(account, {});
          panel(
            p('Invocation result:'),
            ...result.log.map(l => p(l)),
            btn('Continue to SES ->', showSES, 'primary')
          );
        }),
        btn('Continue to SES ->', showSES, 'primary')
      );
      return;
    }
    if (!account.resources.iamRoles['ticket-role']) {
      panel(p('\u26a0\ufe0f Create the IAM ticket-role first.'), btn('Go to IAM', showIAM, 'primary'));
      return;
    }
    panel(
      p('Deploy send-ticket function:'),
      p('Runtime: nodejs24.x | Handler: index.handler | Role: ticket-role'),
      btn('Deploy function', () => {
        const result = createFunction(account, 'send-ticket', { runtime: 'nodejs24.x', handler: 'index.handler', role: 'ticket-role', zipFile: 'festival-app.zip' });
        if (!result.ok) { tell('wizard', result.error); return; }
        tell('wizard', 'Function deployed. It costs nothing until something calls it.');
        showLambda();
      }, 'primary')
    );
  }

  function showSES() {
    setCount('Step 6 -- SES');
    const buyer = 'rina@village.example';
    const addresses = [['sender', account.email], ['test buyer', buyer]];
    const next = addresses.find(([, address]) => !account.resources.sesIdentities[address]);
    tell('pelican', next
      ? 'A new S E S account is in a sandbox. Both the sender and the person receiving must be verified.'
      : 'Both addresses are verified. To email any villager, you must first ask for production access.');
    panel(
      ...addresses.map(([who, address]) => p(`${account.resources.sesIdentities[address] ? '✅' : '⬜'} ${who}: ${address}`)),
      next
        ? btn(`Verify the ${next[0]}`, () => { verifyEmail(account, next[1]); showSES(); }, 'primary')
        : btn('Continue to Amplify ->', showAmplify, 'primary')
    );
  }

  function showAmplify() {
    setCount('Step 7 -- Amplify');
    tell('robot', 'Deploy the festival website. Amplify builds and hosts it with a public URL.');
    const existing = Object.keys(account.resources.amplifyApps);
    if (existing.length > 0) {
      const app = account.resources.amplifyApps[existing[0]];
      panel(
        p(`App: ${existing[0]} | Status: ${app.status}`),
        p(`URL: ${app.url}`),
        ...app.buildLog.map(l => p(l)),
        btn('Continue to Buy a Ticket ->', showOrder, 'primary')
      );
      return;
    }
    if (!account.resources.s3Buckets || Object.keys(account.resources.s3Buckets).length === 0) {
      panel(p('\u26a0\ufe0f Create the S3 bucket with app files first.'), btn('Go to S3', showS3, 'primary'));
      return;
    }
    panel(
      p('Deploy festival-website to Amplify:'),
      btn('Start deployment', () => {
        createAmplifyApp(account, 'festival-website');
        // Drive the state machine through QUEUED->BUILDING->DEPLOYED with UI updates.
        // advanceAmplifyBuild is pure and testable; setTimeout is only the UI delay.
        const tick = (delay) => setTimeout(() => {
          if (!root.isConnected) return;
          const result = advanceAmplifyBuild(account, 'festival-website');
          const app = account.resources.amplifyApps['festival-website'];
          if (!result.done) {
            panel(p(`Status: ${app.status}...`));
            tick(2000);
          } else {
            panel(
              p('\u2705 Status: DEPLOYED'),
              p(`URL: ${app.url}`),
              p('Amplify built and served your app. It can also add a database and sign-in.'),
              btn('Continue to Buy a Ticket ->', showOrder, 'primary')
            );
            tell('robot', 'Website is live in the practice environment. Now test the full ticket order.');
          }
        }, delay);
        panel(p('Status: QUEUED...'));
        tick(1500);
      }, 'primary')
    );
  }

  function showOrder() {
    setCount('Test: buy a ticket');
    tell('wizard', 'All services are connected. Watch the order travel through each one.');
    const stages = ['🧑 Villager', '🌐 Website', '✨ Lambda', '🔑 IAM', '🗄️ DynamoDB', '📧 SES', '🎟️ Confirmation'];
    const stageList = document.createElement('ol');
    stageList.className = 'flow';
    stages.forEach(s => {
      const li = document.createElement('li');
      li.textContent = s;
      stageList.appendChild(li);
    });
    const feedback = p('');
    feedback.setAttribute('role', 'status');
    panel(stageList, feedback, btn('Buy a ticket 🎟️', () => {
      const result = invokeTicketHandler(account, { name: 'Rina', email: 'rina@village.example' });
      [...stageList.children].forEach((li, i) => {
        setTimeout(() => {
          li.classList.add(result.ok || i < 2 ? 'done' : (i === stages.findIndex(s => s.toLowerCase().includes(result.stage)) ? 'error' : ''));
        }, i * 500);
      });
      setTimeout(() => {
        if (!root.isConnected) return;
        const logDiv = document.createElement('div');
        result.log.forEach(l => logDiv.appendChild(p(l)));
        panel(
          stageList, logDiv,
          result.ok ? p(`\ud83c\udfdf\ufe0f Ticket confirmed: ${result.ticketId}`) : p(`\u274c Order failed at: ${result.stage}`),
          btn(result.ok ? 'Continue to Traffic Surge ->' : 'Fix the issue and try again', result.ok ? showSurge : showOrder, 'primary')
        );
      }, stages.length * 500 + 300);
    }, 'primary'));
  }

  function showSurge() {
    setCount('Festival day: traffic surge');
    tell('robot', 'Five thousand villagers arrive at once. How will you handle it?');
    const scenarios = [
      { label: 'Lambda limited to 10 + small fixed database capacity', concurrency: 10, dynamoMode: 'provisioned' },
      { label: 'Lambda up to 100 + DynamoDB on-demand', concurrency: 100, dynamoMode: 'on-demand' },
    ];
    panel(
      p('5,000 villagers try to buy tickets at the same time. Choose a setup. The numbers are simulated.'),
      ...scenarios.map(sc => btn(sc.label, () => {
        const result = runTrafficSurge(account, { concurrency: sc.concurrency, dynamoMode: sc.dynamoMode });
        const logDiv = document.createElement('div');
        result.log.forEach(l => logDiv.appendChild(p(l)));
        const isGood = sc.dynamoMode === 'on-demand';
        tell('robot', isGood ? 'Lambda and on-demand DynamoDB scaled with demand. Always check service quotas before a big event.' : 'Too many requests dropped. Raising concurrency limits and using on-demand capacity helps.');
        panel(
          logDiv,
          p(isGood ? '\u2705 Most orders handled successfully.' : '\u26a0\ufe0f Many orders were dropped.'),
          btn('Try the other setup', showSurge),
          btn('Continue to Cleanup ->', showCleanup, 'primary')
        );
      }))
    );
  }

  function showCleanup() {
    setCount('Clean up');
    tell('turtle', 'The festival is over. Delete what you no longer need so nothing keeps costing money.');

    function renderCleanup() {
      const resources = allResourceIds(account);
      if (resources.length === 0) {
        const bill = account.spend.toFixed(4);
        panel(
          p('\ud83e\uddf9 All resources deleted.'),
          p(`Practice bill: ${bill} Village Coins (this is not a real AWS bill)`),
          btn('Get my trophy \ud83c\udfc6', win, 'primary')
        );
        return;
      }
      const deleteOrder = ['amplifyApps','lambdaFunctions','sesIdentities','dynamoTables','iamRoles','s3Buckets'];
      const listEl = document.createElement('ul');
      resources.forEach(({ type, name }) => {
        const li = document.createElement('li');
        const deps = getDependencies(account, type, name);
        const nameSpan = document.createElement('span');
        nameSpan.textContent = `${type}/${name}`;
        const delBtn = btn('Delete', () => {
          const result = deleteResource(account, type, name);
          if (!result.ok) { tell('turtle', result.error); }
          renderCleanup();
        });
        if (deps.length > 0) {
          delBtn.disabled = true;
          const warn = document.createElement('span');
          warn.textContent = ` (delete ${deps.map(d => d.name).join(', ')} first)`;
          li.appendChild(nameSpan);
          li.appendChild(warn);
        } else {
          li.appendChild(nameSpan);
        }
        li.appendChild(delBtn);
        listEl.appendChild(li);
      });
      const autoBtn = btn('Delete in correct order', () => {
        for (const type of deleteOrder) {
          const names = Object.keys(account.resources[type] || {});
          for (const name of names) deleteResource(account, type, name);
        }
        renderCleanup();
      });
      panel(p('Resources still running:'), listEl, autoBtn);
    }
    renderCleanup();
  }

  function win() {
    mark('badge');
    setCount('Finished!');
    panel(
      p('\ud83c\udfc6 Village Cloud Hero'),
      p('You built, launched, scaled and cleaned up a cloud app. That is what a cloud engineer does!'),
      btn('Back to the island', home, 'primary'),
      btn('Build it again', () => { account = null; playFinale(root, { mark, home }); })
    );
    tell('wizard', 'You built, launched, scaled and cleaned up a cloud app. You are the village cloud hero!');
  }

  // Start
  function start() {
    account = createAccount();
    setupNav(['Billing','S3','IAM','DynamoDB','Lambda','SES','Amplify']);
    tell('turtle', 'The villagers want to book festival tickets online. You will build it step by step. This is a practice environment -- no real AWS account or charges.');
    showSignup();
  }

  function showSignup() {
    setCount('Your practice account');
    $('#nav').hidden = true;
    const details = document.createElement('dl');
    for (const [term, value] of [['Account', account.id], ['Email', account.email], ['Password', 'practice-only'], ['Payment', 'Village Coins (pretend)']]) {
      details.append(Object.assign(document.createElement('dt'), { textContent: term }), Object.assign(document.createElement('dd'), { textContent: value }));
    }
    const download = Object.assign(document.createElement('a'), { href: '/festival-app.zip', download: 'festival-app.zip', textContent: '⬇️ Download the app files (zip)' });
    panel(details, download, btn('Create practice account', () => { $('#nav').hidden = false; showBilling(); }, 'primary'));
  }
  start();
}
