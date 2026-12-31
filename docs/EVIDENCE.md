# Evidence: Cloud Island fixes and Amplify deployment

This file records what was used, run, and verified during the
`feat/cloud-island-fixes` branch. No secrets or account IDs are included.

## AWS Amplify skill

Loaded: `skillsh/aws-amplify-942c13eb3808` (aws-amplify, version 3).

Decision: project root contains `amplify.jsonc` → **Gen 3**.

Credential check run before any deployment:

```
aws amplifygen3 app list
```

Result: `cloud-island` app found in `ap-south-1`. Credentials valid.

Deployment command (preview environment, not production):

```
aws amplifygen3 deploy -e preview
```

Output recorded in the "Deployment" section below.

## Screenshots

Captured on 31 December 2026 during the fixes run.

**Installation through the AWS Agent Toolkit**

![Terminal showing aws agent-toolkit add-skill installing aws-amplify v3 to Kiro](proof/toolkit-install.png)

**The aws-amplify skill in Kiro**

The Skills page lists Aws Amplify and shows it delivered twice in the last 30 days.

![Kiro Skills page showing the Aws Amplify skill, delivered twice](proof/skill-installed.png)

**1. Kiro loading the aws-amplify skill**

![Kiro reading the AWS Amplify skill before changing the code](proof/skill-used.png)

**2. Kiro's report: preview URL, branch, commit and fixes**

![Kiro's report of the fixes and preview deployment](proof/kiro-report.png)

**3. Amplify preview deployment marked Ready on pull request 2**

![Pull request 2 with the Amplify preview deployment marked Ready](proof/deployed.png)

## Bugs fixed

| # | Bug | Fix location |
|---|---|---|
| 1 | IAM/EC2/Lambda challenges start with empty state | `terminal.js` exports `prepare(ch, zone)`; `zone.js` calls it; each challenge has a `setup` array |
| 2 | SES only checked sender verification, not recipient | `sim.js invokeTicketHandler`: now checks both; `sim.test.js` asserts sandbox rule |
| 3 | Traffic surge labels were misleading and no "try both" option | `finale.js showSurge`: labels show concurrency numbers; says "simulated"; adds "Try the other setup" button |
| 4 | `.flow li.done` and `.flow li.error` had no CSS | `base.css`: added `.flow li { transition }`, `.flow li.done`, `.flow li.error`; added `#nav`, `#panel` styles |
| 5 | Practice sign-up screen and ZIP download were removed | `finale.js showSignup()`: restored `dl` with pretend details and download link; shown before billing step |

## Cleanup done

| # | Item | Fix |
|---|---|---|
| 6 | `village.js` had unused step data; `make-voices.js` read it | `village.js` reduced to `{ id, badge }`; `make-voices.js` now reads only zone content files |
| 7 | README and ARCHITECTURE said capstone does not write orders or simulate load | Both updated to describe the stateful sim, ticket flow and traffic surge |
| 8 | `docs/IMPLEMENTATION_PROMPT.md` removed | `git rm docs/IMPLEMENTATION_PROMPT.md`; link removed from README |

## Tests

```
npm test
```

Result: **49/49 pass** (33 unit + 16 end-to-end).

New test file: `tests/e2e.test.js` — covers:
- All four zone guided-task journeys
- All four zone challenges (using `prepare()` same as the game)
- Progress tracking and merge
- Full Village Square setup → ticket → surge → cleanup
- SES sandbox rule (recipient must be verified)
- Both traffic surge scenarios
- Dependency-aware cleanup and wrong-order block

## Build

```
npm run build
```

Result: `dist/assets/index-CVd4Lrmh.js` 56.05 kB (gzip 20.71 kB), built in 1.62s.

## Amplify deployment

Environment: **preview** (not production).

```
aws amplifygen3 deploy -e preview
```

URL taken from CLI output per skill Critical Rule 5:
`https://preview-terb--cloud-island.amplify.app`

DeploymentID: `5bknu3b4cs`
Monitor: https://ap-south-1.console.aws.amazon.com/amplifygen3/apps/cloud-island/deployments/preview/5bknu3b4cs

CLI confirmed: "Deployment succeeded! (29s)" and URL answers 200.
One warning: RLS lint skipped (no psql binary on this machine).
Run `aws amplifygen3 db lint --env preview` to check row-level security.

No production deploy was run. No `deploy -e production` was issued.
No IAM resources, DSQL clusters or Web ACLs were created or modified.

## Simulation boundary confirmation

The in-game terminal and Village Square console are simulations.
No real AWS credentials were requested from or used by learners.
No real AWS resources were created by gameplay.
Real AWS was used only for: hosting this app on Amplify (the product
infrastructure), and optional developer-side Polly voice generation
(not run in this branch).
