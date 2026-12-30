# Development Guide

This guide is for contributors working on Cloud Island's current Vite application.

## Requirements

- Node.js 22.12 or later
- npm
- A modern browser
- Optional: AWS CLI and access to an AWS account only when generating Polly voice assets or working on the real Amplify deployment

The in-game AWS terminal is simulated. Local development and normal gameplay do not require AWS credentials.

## Get started

```bash
git clone https://github.com/mdrafsanjanee/Cloud_island.git
cd Cloud_island
npm install
npm test
npm run dev
```

Vite prints the local development URL in the terminal.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend into `dist/` |
| `npm test` | Run the Node.js test suite |
| `npm run voices` | Generate optional narration assets with Amazon Polly |

Run the tests and production build before submitting changes:

```bash
npm test
npm run build
```

## Project structure

```text
.
├── docs/                 Project documentation
├── migrations/           SQL migration for saved progress
├── public/               Static assets and sample app ZIP
├── scripts/              Optional voice generation script
├── src/
│   ├── content/           Learning-zone and capstone content
│   ├── styles/            Application styles
│   ├── audio.js           Recorded voice and speech synthesis
│   ├── cloud.js           Optional Amplify account/progress client
│   ├── finale.js          Village Square capstone
│   ├── guide.js           Guided CLI teaching interaction
│   ├── main.js            Application wiring and navigation
│   ├── map.js             Responsive island map
│   ├── progress.js        Local progress persistence
│   ├── scene.js           SVG scenes and mascots
│   ├── terminal.js        Local AWS CLI-style simulator
│   └── zone.js            Story, quiz, and zone flow
├── tests/                 Node.js unit tests
├── amplify.jsonc          Amplify app/build configuration
├── index.html             Browser document shell
├── package.json
└── vite.config.js
```

## Adding or changing a learning zone

A typical zone is a default-exported object in `src/content/<service>.js`. The application currently expects these fields:

- `id`: stable identifier used by progress tracking.
- `title`: zone heading.
- `badge`: badge displayed after successful completion.
- `mascot`: one of the mascot IDs supported by `src/scene.js`.
- `done`: completion message.
- `story`: ordered beats, each with a scene key and narration text.
- `quiz`: questions with options, one correct answer index, and an explanation.
- `tasks`: guided terminal tasks with an expected event, explanation, command parts, and success message.

When adding a zone, also update the imports and `zones` registry in `src/main.js`, add a map entry and artwork in `src/map.js`, and extend the simulator and tests if the new lesson requires commands that are not already supported.

### Writing good lesson content

- Teach one concept at a time.
- Explain the real-world problem before introducing the AWS service name.
- Keep narration conversational and captions readable.
- Explain what each command segment does and why it is needed.
- Explain the result and its practical consequence.
- Include realistic mistakes and safe recovery paths.
- Keep AWS terminology accurate; simplify the explanation, not the underlying concept.
- Do not imply that a simulated command changed a real AWS account.

## Extending the terminal simulator

The command interpreter lives in `src/terminal.js`.

When adding command support:

1. Decide which part of the simulated state the command reads or changes.
2. Validate required flags and resource identifiers.
3. Return useful output for both success and failure.
4. Return an event only when the expected learning action has actually occurred.
5. Add tests for successful commands, invalid arguments, missing resources, and unsafe or unsupported operations.
6. Update the relevant zone's guided command parts and success explanation.

Avoid silently accepting unknown commands. A believable error is often a better learning opportunity than a generic success message.

## Updating narration

The browser speech synthesis fallback can speak lesson text without generated files. To generate recorded narration, configure the AWS CLI with an account you control and run:

```bash
aws login
npm run voices
```

The script uses Amazon Polly and writes MP3 files and a manifest under `public/voice/`. Check your AWS pricing and account before generating audio; this may incur charges. Do not commit credentials or local AWS configuration.

## Backend and environment

The optional cloud progress client expects the build-time values `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`. Configure them in the trusted Amplify build environment, not in source code.

The SQL migration under `migrations/` defines the progress table and its row-level-security policies. When changing it, document the migration and test that one authenticated user cannot read or overwrite another user's progress.

## Testing expectations

The current automated tests use Node's built-in test runner. They cover selected content invariants, command behaviour, guided command sequences, and a progress merge case.

Add or update tests whenever you change:

- Lesson or capstone content shape
- Command parsing, validation, or simulated resource state
- Progress persistence or merge rules
- Authentication or cloud-sync behaviour
- Resource creation, dependencies, scaling, or cleanup

A passing unit test suite does not replace browser-level testing. Before a release, manually test the map, each zone, audio controls, keyboard navigation, mobile layout, account flow when configured, and the complete capstone.

## Pull request checklist

- [ ] The change has a focused scope.
- [ ] `npm test` passes.
- [ ] `npm run build` succeeds.
- [ ] New behaviour has tests.
- [ ] Lesson explanations are technically accurate.
- [ ] Captions work without audio.
- [ ] Keyboard focus and reduced-motion behaviour remain usable.
- [ ] No secrets or real AWS credentials were added.
- [ ] Simulated actions are visibly distinguished from real AWS operations.
- [ ] Documentation and screenshots are updated when behaviour changes.


## AWS Amplify Agent Toolkit prerequisites

The application itself can be developed locally with the Node.js version listed above. The current AWS Amplify AI-agent deployment guide separately lists **Node.js 24 or later** and the latest AWS CLI v2 as prerequisites for its Agent Toolkit / Amplify workflow.

To prepare the Amplify agent workflow:

```bash
aws --version
aws amplifygen3 help
aws agent-toolkit add-skill --skill-name aws-amplify
```

Restart the coding agent after installing the skill. Then have the agent inspect the existing `amplify.jsonc`, use the installed Amplify skill, and perform the requested local/deployment workflow. Preserve genuine evidence of installation and actual skill use for the hackathon submission. Never include AWS access keys, secret keys, session tokens, or unredacted account identifiers in screenshots or logs.

Reference: [AWS Amplify — Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html).
