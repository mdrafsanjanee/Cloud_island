# Kira Implementation Brief — Cloud Island

You are the lead engineer responsible for taking the existing Cloud Island repository from its current prototype to a polished, playable AWS-learning game. Work directly in the existing codebase. This is an implementation task, not a request for another review or a list of suggestions.

Repository: https://github.com/mdrafsanjanee/Cloud_island

## 1. Product vision

Cloud Island is a cartoon island where students help villagers solve real problems by learning cloud concepts. It should feel like a small, charming adventure game with useful learning built into the gameplay—not a documentation website with cartoon decorations.

The player visits:
- Pelican Warehouse — Amazon S3, guided by Pip the pelican.
- Gatehouse — AWS IAM, guided by Toru the turtle.
- Robot Workshop — Amazon EC2, guided by Bolt the robot.
- Magic Mill — AWS Lambda, guided by Milo the wizard.
- Village Square — the final multi-service project where the player builds and launches a village festival ticket application.

Keep the island/village setting, existing mascots, friendly narration, visible captions, short lessons, guided terminal, and badge progression. Improve and extend them; do not discard the identity or rewrite the project without a demonstrated need.

The core learning loop is:

**See a problem → understand a concept → make a decision → perform an operation → observe the result → troubleshoot → use the skill in a larger project.**

## 2. First inspect the repository and establish a baseline

Before editing:
1. Read README.md and all files under src/, src/content/, tests/, migrations/, scripts/, docs/, and the existing Amplify/Vite configuration.
2. Run `npm test` and `npm run build`. Record the actual results.
3. Start the app and inspect the current desktop and mobile experience when browser tools are available.
4. Identify existing behaviour and bugs before changing anything.
5. Keep a short implementation checklist and update it as you complete work.

Do not assume that a feature exists because it appears in the README or a roadmap. Verify it in the code.

## 3. Non-negotiable technical and safety boundaries

- Preserve the existing vanilla JavaScript + ES modules + Vite architecture unless there is a compelling, explained reason to change it. Do not migrate to React, Vue, or another framework just for convenience.
- The AWS CLI terminal, AWS account, credentials, billing, service console, resources, errors, and traffic simulation inside the game are fictional local simulation data.
- The game must never silently call AWS APIs, create billable resources, or modify a player's real AWS account.
- Never ask the learner for real AWS access keys, secret keys, production passwords, payment-card details, or real account credentials.
- Never place secrets in frontend code, Vite define values, committed files, browser storage, or public build artifacts.
- Real AWS integration should be limited to clearly separated product infrastructure such as hosting, optional authentication/progress storage, and optional developer-side Polly asset generation.
- If you need to use AWS Agent Toolkit for this project, install and actively use the AWS Amplify skill as required by the project workflow. Do not claim that you used the skill, deployed the app, or generated evidence unless you actually did so.
- Do not create or deploy billable AWS infrastructure, change billing settings, use real AWS credentials, or incur optional Polly costs without explicit authorization.
- Do not push commits or change Git remotes/credentials. Work in the provided workspace and report changes for the repository owner to review.
- Do not remove existing content or assets without checking their use.
- Do not fabricate screenshots, test results, deployment URLs, AWS costs, or hackathon evidence.

## 4. Highest priority: rebuild Village Square as a coherent interactive capstone

The current `src/finale.js` is a useful guided mock console, but service choices are not yet a single persistent cloud environment. The order flow is an animation, and cleanup is currently a simplified list operation. This is the most important improvement.

Turn Village Square into an interactive, stateful practice environment where the student builds a fictional ticket application for the villagers.

### 4.1 Create one shared simulated account and resource model

Design a small, explicit simulation state model. It should be the source of truth for:
- Account/profile identity (fictional, generated locally).
- Budget and alert configuration.
- S3 buckets, object keys, privacy/access configuration, and sample app files.
- IAM roles, policies, trust relationships, and effective permissions at the level needed by this lesson.
- DynamoDB tables, partition/sort keys where used, and ticket/order records.
- Lambda functions, configuration, execution role, deployment status, invocations, and logs.
- SES sender identities, verification state, sandbox restrictions, and sent-message events.
- Amplify app/build/deployment status and public practice URL.
- Resource dependencies, status, identifiers, creation order, and simulated cost metadata.

Keep the model intentionally small and explainable. This is not an attempt to implement all of AWS.

The service panels, simulated CLI, tutorial steps, traffic simulation, logs, and cleanup screen must all read/write the same capstone state. A resource created in one place must be visible in the others.

Individual learning zones may keep isolated practice state, but their behaviour must be consistent with the concepts used by the final project. Do not silently mix the capstone's state with a learner's real AWS account.

### 4.2 Account and billing setup

Create a clearly fictional practice account at the start of the capstone. Use obviously fake details and a visible banner such as **Practice Environment — No real AWS account or charges**.

The learner should:
- Receive mock account details generated locally.
- Never be asked for a real password, secret key, card, bank account, or payment information.
- Set a practice budget.
- Configure a simulated email warning threshold.
- See simulated spend as resources are created/used.
- Learn that a budget alert warns but does not automatically stop spending.
- See a clear explanation of which resources may continue incurring charges in a real AWS account.

Do not make fake account details resemble usable AWS credentials.

### 4.3 S3: provide the application files and storage setup

Use the existing `public/festival-app.zip` as the sample project asset after inspecting its contents. Do not assume it is deployable until verified.

The student should:
- Inspect/list the provided files in the simulated environment.
- Create a uniquely named bucket.
- Choose private access as the recommended safe default.
- Upload or copy the project files into the bucket.
- See object names, keys, sizes or sample metadata, and privacy state.
- Receive useful errors when the bucket is missing, a name is invalid, an object is absent, or access is denied.

Make S3 state visible to the other capstone stages.

### 4.4 IAM: teach least privilege by doing

Let the learner create a role for the ticket-processing function.

The role/policy exercise should:
- Explain the difference between an IAM user, role, and policy at an introductory level.
- Explain that modern AWS workloads should generally use temporary role credentials rather than hard-coded long-lived keys.
- Grant only the actions needed by the ticket function, such as writing a ticket record and sending a confirmation.
- Refuse or warn about AdministratorAccess and overly broad policies.
- Show effective permissions in readable language.
- Produce realistic simulated access-denied errors when a function attempts an unapproved action.

Keep terminology technically correct and avoid implying that this small lesson models every IAM evaluation rule.

### 4.5 DynamoDB: create the orders table

Let the student:
- Create a table for festival ticket orders.
- Choose a meaningful partition key such as `ticketId`.
- Understand why a unique/high-cardinality key is better than a value shared by every order.
- See table status and sample records.
- Inspect a record after a simulated purchase.
- Learn the distinction between a table, item, and attribute.

The ticket purchase flow must actually write a simulated item to this table.

### 4.6 Lambda: deploy and execute the ticket handler

Do not stop at a screen saying that a function has been created. Implement a small, deterministic local ticket-handler function as part of the simulator.

The student should:
- Select or inspect the provided sample handler code.
- Configure a supported runtime and handler.
- Attach the simulated least-privilege IAM role.
- Deploy the function into the mock environment.
- Invoke it with a sample order event.
- See the invocation input, execution result, logs, and any permission or validation errors.
- See a ticket record created in the simulated DynamoDB table.
- See an email event handed to the simulated SES service when permissions and sender configuration allow it.

Use deterministic IDs or a predictable seeded random source in tests. The game must not execute arbitrary code uploaded by a learner.

### 4.7 SES: model email verification and sandbox rules

The learner should:
- Create or verify an obviously fictional sender identity in the practice environment.
- Understand that SES sandbox accounts are restricted to verified recipients/identities, subject to the real service's current rules.
- See why sending to an unverified recipient is rejected in the simulator.
- See a confirmation message event after a valid ticket order.
- Understand that production sending requires the appropriate AWS setup and approval.

Do not send real email from the simulation.

### 4.8 Amplify: deploy the sample website in the simulation

The student should:
- Select the sample project.
- Connect the practice app to the configured mock backend/services.
- Run a simulated build with visible queued/building/success/failure states.
- Receive a stable, clearly fictional practice URL or local in-game preview.
- See build logs and useful failure explanations.
- Understand conceptually what Amplify hosting provides.

Do not claim that this simulated deploy is an actual AWS Amplify deployment.

### 4.9 End-to-end ticket order

After setup, the learner must be able to click a real in-game **Buy a ticket** action.

The simulated request should visibly travel through:

1. Villager/browser submits an order.
2. Hosted practice website receives the request.
3. Lambda ticket handler is invoked.
4. IAM permissions are checked.
5. DynamoDB order item is written.
6. SES confirmation event is generated.
7. A confirmation ticket/reference is shown to the villager.

Each stage must be backed by state and return a meaningful success or failure. If a required resource is missing or misconfigured, the order must fail at the correct stage with a helpful explanation. Do not play a successful animation when the backend simulation has failed.

Provide an event timeline/log that students can inspect and replay.

### 4.10 Traffic surge and scaling challenge

The current capstone asks a traffic-surge multiple-choice question. Expand this into a small, interactive, deterministic simulation.

- Simulate a festival rush of 5,000 incoming visitors/requests; never send 5,000 real network requests.
- Show incoming traffic, processed requests, queued/rejected requests, approximate latency, Lambda concurrency, DynamoDB capacity/throttling, and errors.
- Let students compare an under-provisioned or poorly configured setup with a reasonable setup.
- Explain Lambda concurrency/account limits and DynamoDB on-demand or provisioned capacity at an introductory level.
- Explain that limits and quotas must be checked and, where appropriate, increased ahead of a real event.
- Explain that EC2-based architectures would need a load balancer and Auto Scaling strategy rather than assuming a single small instance can handle the spike.
- Use deterministic simulation rules and tests. Keep every number clearly labelled as a teaching model, not a real AWS benchmark.

### 4.11 Real cleanup with dependencies

Replace the current `built.pop()` clean-up presentation with actual simulated resource deletion.

- Display every created resource and its status.
- Show dependencies and warn before deleting a resource that another resource still needs.
- Provide a sensible deletion order and explain why it matters.
- Delete or detach associated simulated data according to the selected action.
- Update the same resource state used by service panels, CLI, logs, and cost display.
- Finish only when all capstone resources intended for deletion are actually removed or explicitly retained.
- Show a final practice bill/cost summary and make clear it is not a real AWS bill.

Do not let the UI claim cleanup succeeded when resources remain.

## 5. Connect service panels and the simulated CLI

The current `src/terminal.js` creates a new in-memory object with `createCloud()`. Refactor carefully so the capstone CLI and all capstone service panels share the same simulation model.

Requirements:
- Keep the interpreter's supported command set intentionally small and documented.
- Make command parsing safe; validate arguments and names.
- Never use eval, Function constructors, shell execution, or arbitrary code execution to process user input.
- Support useful inspection/list/describe commands.
- Use realistic command output and error categories without claiming exact parity with the AWS CLI.
- Make successful commands change the shared model.
- Make invalid commands fail with a helpful next step.
- Avoid silently accepting unsupported commands.
- Keep the guided, step-by-step command builder, but allow learners to type a command themselves.
- Let students inspect why each command segment is present.
- Add a reset/restart option for the practice account with a confirmation step.
- Keep simulated IDs stable/predictable enough for tests and instructions.

Where a full AWS command would require too much implementation, support a clearly documented subset rather than faking broad compatibility.

## 6. Improve the four learning zones

Keep Pip, Toru, Bolt, and Milo and their story-led teaching structure.

For each zone:
- Preserve the short story, quiz, guided terminal, feedback, and badge.
- Add at least one optional practical challenge or troubleshooting task.
- Let the learner inspect the simulated resource before/after a command.
- Explain errors and recovery, not just the correct answer.
- Keep content accessible to a beginner but technically accurate.
- Use captions even when recorded audio is present.
- Keep the retry/replay flow reliable and avoid duplicate resources when replaying a task.
- Explain important concepts in context: S3 bucket vs object/key; IAM identity vs role vs policy and least privilege; EC2 instance lifecycle and cost implications; Lambda event, function, execution role, invocation, and concurrency.

Review every AWS-specific statement against current AWS documentation when needed. Do not teach an oversimplification that creates a materially wrong mental model.

## 7. Game feel and interface polish

Preserve the existing flat, friendly cartoon art direction, royal/sea/island palette, readable typography, and playful controls.

Improve:
- The island map as a clear home screen with distinct visited, available, completed, and locked states (only lock areas when there is a real prerequisite).
- A clear sense of progress and what the student should do next.
- The service-console interface so it feels like a simplified AWS environment without copying confusing production-console complexity.
- Small transitions and feedback for success, failure, resource creation, deployment, traffic, and cleanup.
- Responsive layout, particularly the narrow/mobile island map and capstone console.
- Empty, loading, offline, and error states.
- Keyboard focus and navigation; do not rely on colour or animation alone.
- Screen-reader announcements for feedback, state changes, and status.
- Colour contrast and clear typography.
- Respect `prefers-reduced-motion`.
- A mute control and working replay controls.
- Visible explanations and captions for every spoken instruction.

Do not add excessive text to screens. Use progressive disclosure: show the next relevant task and let learners inspect more detail when they need it.

## 8. Progress and persistence

Inspect `src/progress.js` and `src/cloud.js` before modifying them.

Keep learning progress separate from the simulated cloud account:
- Progress includes completed story/quiz/terminal/challenge markers and earned badges.
- Capstone resources belong to a practice run, not to the user's real AWS account.
- Make it clear when progress is saved locally and when optional cloud sync is unavailable.
- Improve error handling and avoid silent sync failures.
- Test signing in/out and prevent one user's progress from leaking into another account's visible session.
- Handle registration verification and password recovery according to the actual configured backend capabilities.
- Consider versioning the saved progress structure before adding more fields.
- Do not assume a simple boolean merge is a general solution for conflicting state.

If the learner refreshes the page, preserve only the appropriate practice state and progress. Provide a deliberate reset option so they can replay the capstone cleanly.

## 9. Narration and content pipeline

Keep the current audio strategy:
1. Use a matching generated MP3 when present in the voice manifest.
2. Fall back to browser speech synthesis.
3. Keep text captions visible regardless of audio availability.

Improve:
- Handle missing or failed audio gracefully.
- Ensure replay and navigation cancel previous narration.
- Keep mascots' voices recognisably distinct without harming intelligibility.
- Ensure content updates do not leave stale generated audio references.
- Do not run paid Polly generation unless explicitly authorised.
- Do not remove existing voice assets.

## 10. Code quality and architecture

Refactor only where it makes the simulator easier to reason about and test.

Priorities:
- Separate simulation state, service operations, UI rendering, and content.
- Keep pure validation/business logic out of DOM manipulation where practical.
- Use clear module boundaries and explicit function contracts.
- Avoid giant functions and duplicated resource logic.
- Use safe DOM APIs/textContent for user-provided strings; avoid interpolating untrusted names into innerHTML.
- Keep the project lightweight and avoid adding dependencies without a clear benefit.
- Make error types/messages predictable enough for tests.
- Use deterministic simulation logic.
- Add comments for educational or non-obvious behaviour, not comments that merely restate a line of code.

## 11. Test requirements

Use the existing Node.js built-in test runner unless there is a demonstrated need for an additional tool.

Add tests for:

### Simulator and services
- Resource creation, updates, inspection, and deletion.
- Invalid input and unsupported operations.
- S3 bucket validation, privacy, object upload/listing, and missing-object errors.
- IAM role/policy permissions and denied actions.
- DynamoDB table configuration, item writes, reads, and invalid keys.
- Lambda deployment, invocation, logs, and permission failures.
- SES verification/sandbox restrictions and email event generation.
- Amplify simulated build states and missing configuration.
- Deterministic request/traffic surge outcomes.
- Resource dependency checks and full cleanup.

### Gameplay
- Full completion of each zone.
- Guided command builder and manual typing paths.
- Retry and reset behaviour.
- Successful and failed ticket orders.
- Progress and badge state.
- No false success when a prerequisite is missing.

### Persistence and accessibility
- Local progress load/save/clear and migration/version behaviour.
- Merge behaviour.
- Backend sync errors and account switching where mockable.
- Keyboard access and focus behaviour where browser tests are available.

Before finishing, run at least:
```bash
npm test
npm run build
```

If a browser automation tool is available, add or run end-to-end coverage for a fresh learner completing one lesson and the capstone. Report tests that you could not run instead of pretending they passed.

## 12. CI and release readiness

Add a GitHub Actions workflow that:
- Uses a supported Node.js version compatible with the repository.
- Uses `npm ci`.
- Runs `npm test`.
- Runs `npm run build`.
- Runs for pull requests and pushes to the main development branch.

Do not deploy a production app or provision backend resources automatically as part of ordinary tests. Keep CI safe and deterministic.

Inspect Amplify configuration and document any required environment variables and backend setup. Do not claim the site is deployed until you verify the public deployment from a fresh browser session.

## 13. Documentation

Keep the repository documentation in sync with the actual implementation:
- README: concise product overview, real feature status, local setup, screenshots/demo when available, tech stack, and clear simulation boundary.
- docs/ARCHITECTURE.md: modules, state model, service simulator, backend, audio, and trust boundaries.
- docs/DEVELOPMENT.md: setup, scripts, how to add a lesson/service, testing, and contribution checklist.
- docs/ROADMAP.md: current status and remaining work.
- docs/SUBMISSION.md: current real submission requirements and honest evidence checklist.

Do not mark proposed features as implemented. Do not invent a public URL, usage metrics, AWS spend, or evidence.

## 14. Suggested implementation order

Work in small, testable phases. Do not try to redesign every screen at once.

**Phase A — Stabilise**
- Baseline build/tests.
- Identify obvious bugs and unsafe DOM interpolation.
- Extract a testable simulation state model.
- Add/strengthen CI.

**Phase B — Capstone core**
- Shared state and resource models.
- S3, IAM, DynamoDB, Lambda, SES, and Amplify simulated operations.
- Connect service panels and CLI to the same state.

**Phase C — Complete gameplay**
- Deploy ticket app in simulation.
- Execute a ticket order through the full event path.
- Add logs and inspectable records.
- Build deterministic scaling challenge.
- Implement dependency-aware cleanup.

**Phase D — Learning and polish**
- Troubleshooting challenges in the four zones.
- Progress tracking and replay.
- Accessibility, mobile UI, narration reliability, and visual feedback.

**Phase E — Verify and document**
- Full tests and production build.
- Browser journeys where possible.
- Update docs and screenshots.
- Report unresolved limitations and any work requiring external AWS access.

If time is limited, finish a polished, coherent capstone vertical slice before adding many more features. A smaller end-to-end simulation that genuinely works is better than a large console full of decorative buttons.

## 15. Final handoff format

When implementation is complete, report:
1. What you changed, grouped by phase.
2. The most important gameplay behaviour now working.
3. Files/modules added or changed.
4. Exact test and build commands run, with actual results.
5. Any browser testing performed and what was not tested.
6. Known limitations and unfinished tasks.
7. Any AWS setup, account access, or paid operation that still requires the owner's action.
8. Confirmation that the in-game simulation never used real AWS credentials or provisioned real AWS resources.

Start by inspecting the repository and running the baseline. Then implement the first complete vertical slice. Do not stop after writing a plan.


## 16. Official Amplify Your Ideas competition requirements

The app is being prepared for the AWS Builder Center **Amplify Your Ideas** competition. Follow the official requirements as well as the product specification above:

- The project must be deployed on AWS Amplify using the Amplify Basic/free plan.
- The live application must be publicly reachable by both the AI scoring system and human judges. Keep guest access available; do not put the core experience behind an authentication wall.
- The official judging ship gate is pass/fail. A non-live or inaccessible app does not advance.
- Use the AWS Amplify skill installed in AWS Agent Toolkit to build the application. Installation alone is insufficient: preserve genuine evidence showing the skill being used.
- The official skill installation command is `aws agent-toolkit add-skill --skill-name aws-amplify`. Restart the coding agent after installation. Current AWS docs list latest AWS CLI v2 and Node.js 24 or later as prerequisites for the workflow.
- Inspect and preserve the existing `amplify.jsonc`; do not replace it without understanding the configuration.
- Keep the repository public and retain the MIT licence unless the owner explicitly changes the licensing decision. The rules require a public GitHub repository with an OSI-approved licence.
- The app must be original and must not have been previously published. Do not rewrite git history, fake development dates, or claim an originality check that was not performed.
- Do not create a prior public release merely to test the UI. Use local preview or controlled preview deployments as appropriate, and keep submission timing and the rules in view.
- The deployment must remain available throughout judging. If the project advances to finalist revisions, preserve availability while revising it.
- Do not put AWS account secrets or credentials into the repository, frontend, screenshots, or logs. Redact sensitive data from genuine Agent Toolkit evidence.
- Do not claim Amplify is free without checking the current Basic plan allowances and any separately billed AWS services. Record actual cost/usage from the owner's AWS billing records for the article.
- Do not claim the app is deployed or public until a fresh unauthenticated browser session can reach it.

The submission also requires work outside the codebase: a public video shorter than three minutes and a 500+ word article published on AWS Builder Center. The video must verbally disclose that it was made for the AWS Amplify Your Ideas Competition and its description must begin with `#AWSAmplifyCompetition`. The article must include the build overview/problem, an "aha" moment, a community tip/resource, lessons learned/what would change, the actual running cost, one app category, and links to the live app, public repository, and video.

Official sources:
- https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules
- https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html
- https://aws.amazon.com/amplify/pricing/
