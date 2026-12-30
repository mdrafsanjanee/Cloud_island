# Product Roadmap

This roadmap separates the current implementation from proposed work. Items below are plans, not claims that the functionality already exists.

## Product direction

Make Cloud Island a playful, accessible, hands-on introduction to cloud computing. A learner should understand a concept, make a decision, try the corresponding operation, see what happened, and use the skill in a larger project.

The island and its villagers should remain the centre of the experience. Avoid turning the game into a documentation portal with decorative cartoons.

## Phase 1 — Make Village Square a real simulation

**Goal:** Turn the capstone from a guided sequence of choices into a coherent, stateful cloud-building exercise.

- [ ] Introduce one capstone simulation state shared by the mock account console, terminal, service panels, traffic scenario, and cleanup.
- [ ] Let the learner create a clearly fictional practice account. Never collect real AWS passwords, access keys, or payment details.
- [ ] Model resources with IDs, statuses, configuration, relationships, and events.
- [ ] Let the learner configure a budget and alert; explain that a budget alert warns but does not automatically stop spending.
- [ ] Let the learner create a private S3 bucket and work with the provided sample application files.
- [ ] Let the learner create a least-privilege IAM role and explain the permissions it grants.
- [ ] Let the learner configure a DynamoDB orders table and a meaningful partition key.
- [ ] Let the learner deploy and invoke a simulated Lambda ticket handler.
- [ ] Model SES sandbox behaviour and sender verification.
- [ ] Let the learner publish the sample website through a simulated Amplify deployment step.
- [ ] Show an end-to-end ticket order: browser request, function invocation, database write, and confirmation-email event.
- [ ] Make cleanup delete simulated resources and respect dependencies.

**Acceptance criteria:** The capstone can be completed from a clean state, the order flow only succeeds when required resources are configured, mistakes produce actionable errors, and cleanup leaves no simulated resources behind.

## Phase 2 — Connect the learning zones to the same concepts

- [ ] Extract service simulators into clear modules with documented state and command contracts.
- [ ] Use realistic but intentionally limited AWS CLI command subsets.
- [ ] Reuse the relevant concepts and resource models in the capstone without implying that the practice environment is a full AWS implementation.
- [ ] Add inspection commands, useful resource descriptions, logs, and troubleshooting.
- [ ] Explain the difference between IAM users, roles, policies, and temporary credentials.
- [ ] Explain EC2 stop versus terminate and the continuing cost of attached storage where relevant.
- [ ] Explain Lambda concurrency, service quotas, and DynamoDB capacity/throttling in the traffic exercise.

**Acceptance criteria:** A command or configuration has a visible, testable effect on the simulated state, and the learning explanation matches that effect.

## Phase 3 — Improve learning and progression

- [ ] Add scenario-based challenges in which learners diagnose and fix misconfigurations.
- [ ] Give feedback that explains why an answer or command is wrong.
- [ ] Track demonstrated skills in addition to zone completion.
- [ ] Add optional review challenges for previously completed zones.
- [ ] Add a clear progress view and capstone completion summary.
- [ ] Keep lessons short, narrated, captioned, and usable without sound.
- [ ] Add sensible replay and retry behaviour without accidentally duplicating resources.

**Acceptance criteria:** Learners can identify what they have learned, retry mistakes, and demonstrate understanding through practical tasks.

## Phase 4 — Reliability, accessibility, and testing

- [ ] Add browser-level tests for the complete learning and capstone journeys.
- [ ] Add CI to install dependencies, run tests, and build on pushes and pull requests.
- [ ] Test progress sync, account registration, sign-in, verification, sign-out, and recovery against the configured backend.
- [ ] Improve progress conflict handling and offline behaviour.
- [ ] Test resource limits and malformed simulator input.
- [ ] Audit keyboard navigation, screen-reader announcements, colour contrast, captions, and reduced motion.
- [ ] Test responsive layouts on small screens.
- [ ] Add clear error states for missing audio, unavailable backend, failed sync, and failed deployments.

**Acceptance criteria:** A clean checkout can be tested and built in CI; critical user journeys work with keyboard input and without audio; users receive clear feedback when optional services are unavailable.

## Phase 5 — Presentation and release readiness

- [ ] Add a short gameplay GIF and screenshots to the README.
- [ ] Add a concise architecture diagram and an explicit real-versus-simulated services explanation.
- [ ] Deploy a public demo on AWS Amplify and verify the URL from a fresh browser session.
- [ ] Record a short demo showing one complete lesson and the full capstone.
- [ ] Document actual AWS usage and costs from billing records; do not estimate or invent spend.
- [ ] Capture the required evidence of AWS Agent Toolkit / Amplify skill usage for the relevant submission.

## Non-negotiable product boundaries

- The in-game account and all billing details are fictional.
- The practice console must never silently provision real AWS resources.
- Real AWS credentials must never be requested or stored by the frontend game.
- Actual infrastructure use is limited to clearly documented product operations such as hosting, optional authentication/progress storage, and optional voice generation.
- The simulator should be honest about where it simplifies real AWS behaviour.
