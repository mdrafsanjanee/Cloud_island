# Amplify Your Ideas — Submission Readiness

**Official event:** [AWS Builder Center — Amplify Your Ideas](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=about)  
**Official rules:** [Competition rules and terms](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules)  
**Last checked:** 31 December 2026

This is a working checklist based on the official Builder Center page and rules. Check an item only after it has actually been completed and evidence has been saved. The official terms control if this checklist and the event page differ.

## Deadline and judging window

The official submission period ends **15 January 2027 at 11:59 PM Pacific Standard Time (PST)**.

That is **16 January 2027 at 1:59 PM Bangladesh Standard Time (UTC+6)**. Do not leave the Builder Center submission until the final minutes.

The published judging timeline is:

| Milestone | Official schedule |
|---|---|
| Submission deadline | 15 January 2027, 11:59 PM PST |
| Gate 1 — AI scoring + human review | Week of 18 January |
| Gate 2 — human judging; top 50 finalists | Week of 25 January |
| Finalist revisions | Week of 1 February; one week to revise |
| Gate 3 — final human judging; 10 winners | Week of 8 February |
| Winners announced | Week of 22 February |

The rules describe the judging period as 16 January 2027, 12:00 AM PT through 12 February 2027, 11:59 PM PT. Keep the app live and publicly reachable throughout judging. If selected as a finalist, keep it available during the revision window too.

## Mandatory submission requirements

All of the following are required. The live deployment has a pass/fail ship gate: a project that is not live and accessible to both the AI scoring system and human judges does not advance, regardless of the quality of its idea or article.

### 1. AWS Agent Toolkit proof

- [ ] Install the AWS Agent Toolkit and the AWS Amplify skill.
- [ ] Use the skill through the coding agent to build the application; installation alone is not sufficient.
- [ ] Save genuine screenshots or logs showing installation and actual use.
- [ ] Include evidence of the agent working with the Amplify workflow, not only a screenshot of the installed skill.
- [ ] Redact account IDs, ARNs where appropriate, access tokens, session tokens, secret keys, and other sensitive information before sharing evidence.

Official AWS workflow reference: [Deploy with AI coding agents — AWS Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html).

The official guide lists these prerequisites for the current workflow:
- Latest AWS CLI v2.
- Node.js 24 or later.
- Valid AWS sign-in and permissions for Amplify.
- Install the skill with:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

Restart the coding agent after installation. The guide then demonstrates `aws amplifygen3 create` and `aws amplifygen3 deploy`. Since this repository already contains `amplify.jsonc`, the agent should inspect and use the existing configuration rather than blindly replacing it.

Suggested evidence to preserve:
1. `aws --version` and `aws amplifygen3 help` output.
2. The successful `aws agent-toolkit add-skill --skill-name aws-amplify` output.
3. A screenshot or log showing the coding agent restarted with the skill available.
4. The agent conversation/tool activity showing that it consulted and used the Amplify skill while modifying or deploying Cloud Island.
5. Relevant Amplify CLI output and the resulting deployment URL.

Do not fabricate evidence or claim the skill was used if the build session does not show it.

### 2. Amplify deployment and free tier

- [ ] Deploy the web app on AWS Amplify using the qualifying free Basic plan.
- [ ] Confirm the deployed frontend is actually served by AWS Amplify.
- [ ] Verify any configured backend works in the deployed environment.
- [ ] Check that required environment variables are configured in the trusted Amplify environment and no secrets are committed.
- [ ] Record the deployed app URL and deployment evidence.

Current AWS pricing page, checked 31 December 2026: [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/).

The Basic plan is listed at **$0/month** and currently includes, among other limits:
- Up to 25 apps and 2 environments per app.
- Up to 2 backends and 10 branches total.
- 5 vCPU-hours of hosting compute and 400 GB-hours of hosting memory.
- 100 BCU-hours of backend compute per backend.
- 1 GB of database storage per backend.
- 100 GB data transfer and 1 million requests.

On Basic, the applicable resource pauses when its allowance is reached; Amplify says it does not bill for the Basic plan. The plan covers Amplify only. Other AWS services used by an app can bill separately. Recheck the pricing page before deployment and before writing the article, because pricing and allowances may change.

### 3. Live public app — mandatory ship gate

- [ ] Provide a working public URL.
- [ ] Open it in a private/incognito browser session where you are not signed in.
- [ ] Confirm the landing page loads without an account, invitation, VPN, or private-network requirement.
- [ ] Confirm the AI scoring system and human judges can reach the app.
- [ ] Test the complete main journey from a clean browser session.
- [ ] Check mobile and desktop rendering.
- [ ] Check that the URL remains active during the entire judging period.

**Recommendation:** Keep guest access available. Account sign-in may remain optional for saved progress, but do not put the learning experience behind an authentication wall. The official rules require public accessibility to both the AI scoring system and human judges; supplying test credentials is less reliable than an accessible guest path.

Public URL: **[Add verified Amplify URL]**

The existing application has a guest mode when the optional backend is not configured. Verify the deployed configuration preserves reviewer access.

### 4. Public GitHub repository and OSI licence

- [x] Repository is public: [mdrafsanjanee/Cloud_island](https://github.com/mdrafsanjanee/Cloud_island).
- [x] Application source is present.
- [x] `README.md` is present and includes local setup/build/test instructions.
- [x] `amplify.jsonc` is present.
- [x] `LICENSE` identifies the project as MIT.
- [x] GitHub identifies the repository licence as MIT; MIT is an OSI-approved open-source licence.
- [ ] Run the documented setup, tests, and production build from a clean checkout before submission.
- [ ] Confirm no secrets, private environment files, account IDs, or credentials have been committed.

The official rules require a **public GitHub code repository under an approved OSI Open Source License**, not merely a link to a private or inaccessible repository. By publishing under MIT, the project can be viewed, used, and shared under that licence. The participants retain ownership of their submissions, subject to the licence they choose.

### 5. Original-work / previously unpublished requirement

The official rule requires an original application that **has not been previously published**.

Repository checks performed on 31 December 2026:
- The repository is public.
- GitHub reports the repository was created on 30 December 2026.
- The visible Git history begins with initial commits dated 30 December 2026.
- The repository currently has one branch, `main`.
- GitHub reports no releases.

This is consistent with the repository being created during the competition submission period, which began on 7 December 2026. It does **not**, by itself, prove that no earlier public deployment or publication existed elsewhere.

Owner verification:
- [ ] Confirm Cloud Island was not publicly released or published before the competition entry.
- [ ] Check the AWS Amplify console for any prior app/deployment history and confirm there was no earlier public release that would conflict with the rule.
- [ ] Check any previous domains, hosting providers, demo links, or social posts where the app may have been publicly available.
- [ ] Preserve the genuine Git history. Do not rewrite commit dates or manufacture an appearance of originality.

A public GitHub repository is explicitly required by the competition; publishing the source repository is not a reason to hide the code. The separate requirement is that the application itself be original and not previously published.

### 6. Demo video

- [ ] Record a video **shorter than three minutes**. Judges are not required to watch beyond three minutes.
- [ ] Upload it with public visibility to YouTube, Vimeo, Facebook Video, or Youku.
- [ ] Clearly show the live application working.
- [ ] Open with the problem and intended user.
- [ ] Demonstrate the app end-to-end; do not show unimplemented features as completed.
- [ ] Verbally mention that the video was made for the **AWS Amplify Your Ideas Competition**.
- [ ] Put **`#AWSAmplifyCompetition` at the beginning of the video description**.
- [ ] Do not use third-party trademarks, copyrighted music, or other copyrighted material unless you have permission.
- [ ] Add the public video URL to the Builder Center submission and the article.

Suggested 2:50 structure (adapt to the final, working app):

| Time | What to show |
|---|---|
| 0:00–0:20 | The problem and the intended learner |
| 0:20–0:40 | The island map and mascots |
| 0:40–1:15 | One complete lesson: story, quiz, and guided terminal |
| 1:15–2:20 | Village Square and the strongest fully working capstone journey |
| 2:20–2:40 | The real Amplify deployment and the simulated-vs-real boundary |
| 2:40–2:50 | A concise takeaway and competition disclosure |

### 7. AWS Builder Center article — 500+ words

- [ ] Publish an article of at least **500 words on AWS Builder Center**.
- [ ] Include a clear overview of Cloud Island.
- [ ] Explain why it matters and the real problem it solves.
- [ ] Include a genuine "aha" moment from building it.
- [ ] Share a useful tip or community resource that helped.
- [ ] Explain what you learned and what you would do differently.
- [ ] Report the cost of running the application.
- [ ] State the selected app category.
- [ ] Include links to the live application, public code repository, and demo video.

Use the real AWS billing data and actual deployment configuration for the cost section. Do not simply state "$0" because Amplify Basic is $0/month: separately check any other AWS services or paid operations used by the project, including any Polly voice generation. Clearly distinguish recurring monthly charges from one-time development/asset-generation costs. If the actual cost is zero, substantiate it with the bill/usage view for the relevant period.

Article URL: **[Add published AWS Builder Center article URL]**

### 8. Builder Center category tag

Choose **one** category and use its exact tag on the Builder Center project/submission:

- `#workplace-efficiency`
- `#daily-life-enhancement`
- `#commercial-potential`
- `#social-good`
- `#personal-expression`

**Recommended category for Cloud Island: `#social-good`.**

The strongest framing is accessible cloud education for beginner students who lack a safe or affordable way to experiment with cloud infrastructure. The project lets learners practise foundational cloud concepts in a no-charge simulation rather than needing to provision real resources.

To support the category's impact criterion, identify a specific learner group and collect honest evidence such as lesson completion, pre/post knowledge checks, successful practical challenges, and learner feedback. Do not claim measurable impact before collecting it.

- [ ] Select `#social-good` in Builder Center.
- [ ] Use the matching category in the article.
- [ ] Make the target learner and intended educational benefit explicit.

## Judging criteria — 25% each

AWS scores all submissions on four equally weighted criteria:

| Criterion | What Cloud Island should demonstrate |
|---|---|
| Technical innovation and originality | A coherent game-based way to learn cloud architecture; meaningful use of Amplify and AWS services |
| Craft and execution | Responsive, reliable live app; useful error handling; clean repository and runnable README |
| Usefulness and impact | A clearly identified learner group and demonstrated educational benefit |
| Creativity and storytelling | A compelling problem-led demo and article with an honest build insight |

The gates are:
- Gate 1: AI scoring and human review; top 100 advance.
- Gate 2: AWS expert review; top 50 become finalists.
- Finalist revisions: one week after feedback.
- Gate 3: final judging; 10 winners, one champion and one runner-up in each category.

## Eligibility quick check

The published rules require a participant to:
- Be at least 18 years old.
- Have a Builder Center profile.
- Not live in one of the countries/regions excluded by the rules.
- Not be an Amazon employee, employee of an Amazon subsidiary/affiliate (including AWS), or an immediate family member / member of the household of such an employee.

Bangladesh is not named in the excluded-country list in the rules checked on 31 December 2026. Each entrant must still meet the age, profile, and employment/family eligibility conditions. A team may contain up to five people; the rules allow one entry per person or team.

## Current repository readiness snapshot

Checked on 31 December 2026:

| Requirement | Status | Evidence / remaining action |
|---|---|---|
| Public GitHub repository | <badge>Verified</badge> | Repository visibility is public |
| MIT OSI-approved licence | <badge>Verified</badge> | `LICENSE` is MIT |
| README | <badge>Present</badge> | Local setup/build/test instructions added; run from clean checkout |
| `amplify.jsonc` | <badge>Present</badge> | File exists in repository |
| AWS Amplify skill installed and used | <badge color="warning">Not evidenced here</badge> | Save terminal and agent-use proof |
| Amplify Basic deployment | <badge color="warning">Not verified</badge> | Deploy and confirm plan |
| Live public URL / ship gate | <badge color="warning">Not verified</badge> | Add URL and test guest access |
| Prior-publication check | <badge color="warning">Owner check required</badge> | GitHub chronology checked; external deployment history not accessible here |
| Demo video | <badge color="warning">Not published</badge> | Record, upload publicly, add disclosure |
| Builder Center article | <badge color="warning">Not published</badge> | Write 500+ words and include required links/cost |
| Category tag | <badge color="warning">Not submitted</badge> | Select `#social-good` |

## Evidence and release checklist

Keep genuine evidence in a private working folder until it is ready to be shared. Do not commit account credentials or raw sensitive logs.

- [ ] Toolkit installation output.
- [ ] Evidence of the skill being used by the coding agent to build the app.
- [ ] Successful Amplify deploy output and the `Visit` URL.
- [ ] Amplify Basic plan / usage evidence.
- [ ] Incognito/public accessibility check on desktop and mobile.
- [ ] AWS billing/usage record supporting the article's cost figure.
- [ ] Final video URL and a copy of its public description.
- [ ] Published Builder Center article URL.
- [ ] Builder Center project URL and selected category tag.
- [ ] Final eligibility and original-work confirmation.

## Final ship-gate test

Before submitting, test from a clean browser session with no owner/admin session:

1. Open the public Amplify URL.
2. Confirm the app loads without authentication or private access.
3. Complete the first lesson and at least one practice interaction.
4. Open Village Square and test the fully implemented capstone path.
5. Confirm audio can be muted and captions remain visible.
6. Check console/network errors and mobile layout.
7. Repeat the test from a second browser or device.
8. Keep the deployment alive through the judging window.

Do not mark the project ready until all mandatory submission items are complete and public.

## Official references

- [Hackathon About page](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=about)
- [Official rules and terms](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules)
- [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/)
- [AWS Amplify — Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)
