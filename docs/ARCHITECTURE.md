# Architecture

This document describes the repository as it exists today. It also records the boundaries that future work should preserve.

## Product overview

Cloud Island is a browser-based, cartoon-style learning game. A learner explores an island, visits service-themed locations, follows a narrated story, answers a short quiz, and practises a small set of AWS CLI-style commands in a local simulator.

The current learning locations are:

| Location | Service | Mascot |
|---|---|---|
| Pelican Warehouse | Amazon S3 | Pip the pelican |
| Gatehouse | AWS IAM | Toru the turtle |
| Robot Workshop | Amazon EC2 | Bolt the robot |
| Magic Mill | AWS Lambda | Milo the wizard |
| Village Square | A multi-service ticket-app scenario | Multiple mascots |

The terminal and Village Square console are practice simulations. They do not provision, modify, or delete resources in a learner's AWS account.

## Runtime architecture

```mermaid
flowchart TD
    Browser[Browser]
    Main[src/main.js]
    Map[src/map.js]
    Zone[src/zone.js]
    Finale[src/finale.js]
    Content[src/content/*.js]
    Terminal[src/terminal.js]
    Progress[src/progress.js]
    Cloud[src/cloud.js]
    Audio[src/audio.js]

    Browser --> Main
    Main --> Map
    Main --> Zone
    Main --> Finale
    Zone --> Content
    Zone --> Terminal
    Zone --> Audio
    Finale --> Content
    Main --> Progress
    Main --> Cloud
    Progress --> LocalStorage[(Browser localStorage)]
    Cloud --> Backend[Optional Amplify backend]
    Audio --> Polly[Optional generated Polly files]
    Audio --> Speech[Browser speech synthesis fallback]
```

### Application entry point

- `index.html` defines the page shell, header controls, account dialog, and app mount point.
- `src/main.js` wires the map, zones, finale, audio controls, progress state, and optional account sync.
- `src/map.js` renders the responsive island map and service locations.
- `src/zone.js` runs the story, quiz, guided terminal, and badge flow for an individual learning zone.
- `src/finale.js` runs the Village Square capstone experience.
- `src/content/` contains the narrative, quiz questions, command-building steps, and capstone scenario data.
- `src/scene.js` contains the original SVG mascot and scene artwork.
- `src/styles/` contains the visual styles.

### Practice terminal

`src/terminal.js` is a deliberately limited command interpreter. It keeps in-memory state for buckets, IAM users, EC2 instances, Lambda functions, and sample files. It validates the subset of commands used by the lessons and returns simulated command output.

Important current limitation: each guided-terminal session creates its own new simulation state. The zone simulators and Village Square do not yet share one persistent resource graph. The simulator is an educational model, not a complete or authoritative implementation of the AWS CLI or AWS service behaviour.

### Village Square

`src/finale.js` presents a mock service console and a guided ticket-app scenario. It currently models choices and a simplified order-flow animation. It does not currently deploy the downloaded app, execute a real Lambda function, write to DynamoDB, send an email through SES, or run a load test. The clean-up sequence is also a simplified presentation rather than a complete dependency-aware resource deletion system.

The downloadable `public/festival-app.zip` is a sample project asset. Its presence should not be presented as proof that the capstone has deployed it.

## Data and persistence

### Local progress

`src/progress.js` stores completion flags in browser local storage under `cloud-island-progress`. Progress is grouped by zone and includes markers such as story, quiz, terminal, and badge completion.

### Optional account sync

`src/cloud.js` creates an Amplify backend client only when both build-time values are available:

- `AMPLIFY_BACKEND_URL`
- `AMPLIFY_BACKEND_PUBLISHABLE_KEY`

When configured, the account flow can sign in, sign up, fetch progress, and upsert progress to the `progress` table. The SQL migration in `migrations/` enables row-level security and scopes records to the authenticated owner.

The current merge behaviour combines completion flags. It is intentionally simple and should not be described as a conflict-resolution system for arbitrary user data. Authentication verification, recovery, and production error handling should be checked against the actual configured backend.

## Audio

`src/audio.js` prefers generated MP3 files listed in `public/voice/manifest.json`. When a matching file is unavailable, it uses the browser's speech synthesis where supported.

`npm run voices` runs `scripts/make-voices.js`, which calls Amazon Polly using the AWS CLI and writes generated audio into `public/voice/`. Polly usage may incur charges in the AWS account used to generate the files. Audio generation is a developer operation; the browser game does not need AWS credentials to play the generated files.

Captions remain visible so the game is usable without audio.

## Trust and security boundaries

1. Never ask learners to enter real AWS access keys, secret keys, payment-card details, or production passwords into the game.
2. Keep the simulated AWS account, billing balance, credentials, resources, and service responses clearly labelled as fictional practice data.
3. Do not put AWS secret credentials in frontend code, Vite define values, committed files, or browser storage.
4. The browser simulation must never silently call AWS APIs or provision billable resources.
5. Real AWS integration, where required for hosting, authentication, progress storage, or optional Polly asset generation, must remain separate from the in-game practice environment.
6. Keep the progress table protected by row-level security and verify policies with authenticated and unauthenticated test cases.

## Deployment boundary

The repository includes Vite build configuration and an Amplify configuration file. The intended deployment output is `dist/`. Actual backend provisioning and deployment depend on the AWS Amplify environment and CLI/toolkit configuration; a successful local build alone does not prove that the hosted application or backend is live.
