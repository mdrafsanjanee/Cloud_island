# Cloud Island

A cartoon game that teaches AWS. Students help a village move to the cloud, guided by voiced mascots.

| Place | Teaches |
|---|---|
| Pelican Warehouse | Amazon S3 |
| Gatehouse | AWS IAM |
| Robot Workshop | Amazon EC2 |
| Magic Mill | AWS Lambda |
| Village Square | Building, launching, scaling and cleaning up a ticket app (Billing, DynamoDB, SES, Amplify) |

The terminal and service console are simulations. They never touch a real AWS account.

## Run it
Needs Node.js 22.12 or later.

    npm install
    npm test
    npm run dev

Without a backend the game runs in guest mode (progress stays in the browser).

## Recorded voices (optional)
    aws login
    npm run voices

Records each line with Amazon Polly (charged to your AWS account) into `public/voice/`. Run again after changing text.

## Deploy to AWS Amplify (Gen 3)
Needs the latest AWS CLI v2.

    aws login
    aws agent-toolkit add-skill --skill-name aws-amplify
    aws amplifygen3 app list
    aws amplifygen3 deploy
    aws amplifygen3 deploy -e production

## How it uses AWS
- Amplify Gen 3 hosting
- Amplify backend: sign-in, and a Postgres table with row level security for saved progress
- Amazon Polly (optional) for narration
