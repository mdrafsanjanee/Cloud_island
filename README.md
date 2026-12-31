<img src="public/logo.png" alt="Cloud Island logo" width="96">

# Cloud Island

**Learn AWS by helping a village move to the cloud.**

Cloud Island is a cartoon-style browser game that introduces cloud computing through short stories, friendly voiced mascots, quizzes, and a guided AWS CLI-style practice terminal. Learners visit different places around an island, learn one cloud concept at a time, and then bring those ideas together in a village ticket-app capstone.

The goal is to make cloud concepts approachable without reducing the experience to a text-heavy tutorial.

## The island

| Location | AWS concept | What the learner practises |
|---|---|---|
| Pelican Warehouse | Amazon S3 | Buckets, objects, uploads, and private storage |
| Gatehouse | AWS IAM | Users, policies, permissions, and least privilege |
| Robot Workshop | Amazon EC2 | Instances, instance types, inspection, stopping, and termination |
| Magic Mill | AWS Lambda | Functions, invocation, and event-driven computing |
| Village Square | Multiple services | A simulated ticket-app architecture using Billing, S3, IAM, DynamoDB, Lambda, SES, and Amplify |

Each of the four learning zones follows a story → quiz → guided command exercise → badge progression. Narration has visible captions and can use generated Polly recordings or browser speech synthesis.

## What is implemented today

- Responsive island map with five locations.
- Original SVG mascot and scene artwork.
- Four narrated service lessons with quizzes.
- Step-by-step command construction and a local AWS CLI-style simulator for S3, IAM, EC2, and Lambda.
- A stateful Village Square capstone: practice account, budget, S3, IAM, DynamoDB, Lambda, SES and Amplify, a ticket test, a traffic surge and dependency-aware clean-up.
- A troubleshooting challenge in each learning zone.
- Local browser progress storage, with optional Amplify-backed account and progress sync when configured.
- Optional Amazon Polly voice asset generation, with browser speech synthesis as a fallback.
- Node.js unit tests for selected content, terminal behaviour, guided commands, and progress merging.

### Important simulation boundary

The terminal and Village Square console are **practice simulations**. They do not connect to a learner's AWS account and do not create, modify, or delete real AWS resources. Orders, emails, traffic numbers and costs are simulated in the browser; the sample ZIP is never deployed or executed. See [Architecture](docs/ARCHITECTURE.md).

Never enter real AWS credentials, payment-card details, or production passwords into the game.

## Try it locally

### Requirements

- Node.js 22.12 or later
- npm
- A modern browser

Normal local gameplay does not require an AWS account or AWS credentials.

### Install and run

```bash
git clone https://github.com/mdrafsanjanee/Cloud_island.git
cd Cloud_island
npm install
npm test
npm run dev
```

Vite prints the local development URL after the dev server starts.

### Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start the local Vite server |
| `npm test` | Run the Node.js test suite |
| `npm run build` | Create the production build in `dist/` |
| `npm run voices` | Generate optional narration assets with Amazon Polly |

## Optional recorded narration

Cloud Island can use pre-generated Amazon Polly MP3 files. To generate them, configure the AWS CLI with an account you control, then run:

```bash
aws login
npm run voices
```

The script writes recordings and a manifest under `public/voice/`. Amazon Polly usage may incur charges in the AWS account used to generate the recordings. This is a developer-side asset-generation task; the browser game itself does not need AWS credentials to play generated files.

When recordings are missing, the application falls back to browser speech synthesis where supported. Captions remain visible.

## Optional saved progress

Without a configured backend, progress stays in the current browser using local storage.

The optional Amplify backend client reads these build-time values:

- `AMPLIFY_BACKEND_URL`
- `AMPLIFY_BACKEND_PUBLISHABLE_KEY`

When both are available, the application can offer email/password sign-in and synchronise progress through the `progress` table. The SQL migration and row-level-security policies are in `migrations/`. Configure values in the trusted deployment environment; do not commit secrets or put AWS secret access keys in frontend code.

## Technology

- Vanilla JavaScript with ES modules
- Vite
- SVG and CSS for the island, characters, and scenes
- Browser speech synthesis, with optional Amazon Polly-generated audio
- Optional Amplify backend client for authentication and progress
- Node.js built-in test runner

## Project documentation

- [Architecture and system boundaries](docs/ARCHITECTURE.md)
- [Development and contribution guide](docs/DEVELOPMENT.md)
- [Product roadmap](docs/ROADMAP.md)
- [Hackathon submission checklist](docs/SUBMISSION.md)
- [Evidence of AWS Amplify skill use](docs/EVIDENCE.md)

## Project structure

```text
.
├── docs/                 Architecture, development, roadmap, and submission docs
├── migrations/           SQL migration for saved progress
├── public/               Static assets and sample app ZIP
├── scripts/              Optional Polly voice generation
├── src/
│   ├── content/           Learning lessons and capstone content
│   ├── styles/            Application styles
│   ├── audio.js            Narration and audio controls
│   ├── cloud.js            Optional backend integration
│   ├── finale.js           Village Square capstone
│   ├── guide.js            Guided terminal interaction
│   ├── main.js             Application entry point and wiring
│   ├── map.js              Island map
│   ├── progress.js         Local progress storage
│   ├── scene.js            SVG scenes and mascots
│   ├── terminal.js         AWS CLI-style practice simulator
│   └── zone.js             Learning-zone flow
├── tests/                 Automated tests
├── amplify.jsonc          Amplify app/build configuration
├── index.html
├── package.json
└── vite.config.js
```

## Contributing

Current Contributor: 
[Md. Rafsan Janee](https://github.com/mdrafsanjanee)

Start with the [Development Guide](docs/DEVELOPMENT.md). Before submitting a change, run:

```bash
npm test
npm run build
```

Keep lessons technically accurate, make captions available without sound, test keyboard and mobile use, and clearly label simulated behaviour. Never add real credentials or make the in-game practice terminal provision AWS resources.

## Licence

See [LICENSE](LICENSE).
