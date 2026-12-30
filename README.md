# 🎠

TypeScript starter kit for AWS Lambda.

The kit contains a small application that you can deploy:

```
request → API (Web Function) → SQS queue → worker (Event Function)
                                   └→ dead-letter queue
```

The kit includes:

- [Lambda Web Functions and Event Functions](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) on Node.js 26 and Arm64
- [AWS SAM](https://aws.amazon.com/serverless/sam/) for the infrastructure
- [Powertools for AWS Lambda](https://docs.aws.amazon.com/powertools/typescript/latest/) for routes, logs, and batches
- [Zod](https://zod.dev) for data validation
- [Rolldown](https://rolldown.rs), which makes one file for each function
- [Vitest 5](https://vitest.dev) for unit tests
- [Oxlint and Oxfmt](https://oxc.rs), with the anti-slop lint rules, and TypeScript 7
- [`AGENTS.md`](./AGENTS.md), which contains the instructions for coding agents

## Installation

You must have [Bun](https://bun.sh), Node 26, and the
[SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
1.175 or a newer version.

1. Install the packages: `bun install`
2. Make the environment file: `cp .env.example .env`
3. Start the API: `bun run dev`
4. Send a request: `curl http://127.0.0.1:3000/`

You do not need Docker or an AWS account for these steps.

The route `POST /greetings` sends a message to a queue. To use this route locally, deploy the stack.
Then, put the `GreetingQueueUrl` value from `sam list stack-outputs` in `.env`.

### Worker

With Docker, the SAM CLI can run the worker on your computer:

```bash
bun run build
sam local invoke WorkerFunction --event events/greetings.json
```

The event contains a correct message and an incorrect message. Thus, the response contains one
failure.

On a computer with an Intel processor, add `--parameter-overrides WorkerArchitecture=x86_64`.

## Checks

To do all the checks at the same time, use this command. It does not use your AWS account.

```bash
bun run verify
```

To do one check, use one of these commands:

| Command                 | Function                                                                    |
| ----------------------- | --------------------------------------------------------------------------- |
| `bun run check`         | Finds type errors                                                           |
| `bun run lint`          | Finds lint errors. `bun run lint:fix` corrects some of them                 |
| `bun run lint:template` | Finds errors in `template.yaml`                                             |
| `bun run format`        | Formats the files. `bun run format:check` only finds errors                 |
| `bun run test`          | Does the unit tests. `bun run test:watch` does them again after each change |
| `bun run build`         | Makes the bundles in `dist`                                                 |

## Deployment

**CAUTION: Do not deploy with the root user of your AWS account. Use an IAM role or IAM Identity
Center.**

1. Set the stack name in `samconfig.toml`.
2. Set the Region: `export AWS_REGION=us-east-1`. Not all Regions have Web Functions. Refer to
   [AWS Capabilities by Region](https://builder.aws.com/build/capabilities).
3. Deploy the stack: `bun run deploy`. This command does all the checks before it changes the stack.
4. Send a request to the API. Refer to [Access to the API](#access-to-the-api).
5. Make sure that the worker received the message: `sam logs`. The log shows `hello Ada`.

A deployment can be successful when the API cannot start. Thus, always do steps 4 and 5.

The first deployment can fail with the message `The execution role cannot be assumed`. This is a
[known CloudFormation problem](https://github.com/aws-cloudformation/cloudformation-coverage-roadmap/issues/2598).
Enter `sam delete`, and then deploy again.

To see the logs, enter `sam logs --tail`. To remove the stack, enter `sam delete`.

### Access to the API

The API accepts only requests that have an AWS signature. To send a signed request, use `curl` and
the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) 2.9 or a
newer version. Get `API_URL` from `sam list stack-outputs`.

```bash
eval "$(aws configure export-credentials --format env)"

curl "$API_URL/greetings" \
  --json '{"name":"Ada"}' \
  --aws-sigv4 "aws:amz:${AWS_REGION}:lambda" \
  --user "$AWS_ACCESS_KEY_ID:$AWS_SECRET_ACCESS_KEY" \
  --header "x-amz-security-token: $AWS_SESSION_TOKEN" \
  --header 'x-amz-content-sha256: UNSIGNED-PAYLOAD'
```

**CAUTION: This command makes the API public. Add authentication to the application first.**

```bash
sam deploy --parameter-overrides ApiAuthType=ApplicationManaged
```

For a custom domain, AWS WAF, or a cache, put
[Amazon CloudFront](https://docs.aws.amazon.com/lambda/latest/dg/web-functions-endpoint-access-control.html)
in front of the API.

### Limits

The template sets limits that prevent a large invoice:

- The API accepts a maximum of 100 requests each second and uses a maximum of 10 environments.
- The worker processes a maximum of 10 batches at the same time.
- CloudWatch keeps the logs for 14 days.

Change these values in `template.yaml` when you know your traffic.

## Agent skills

The [AWS skills](https://github.com/aws/agent-toolkit-for-aws) are in `.agents/skills` with a symlink to `.claude/skills`.

**CAUTION: Examine a skill before you install it. Some public skills contain malware.**

- Get skills only from the repository of a known owner. Do not use the lists on skills.sh.
- To update the installed skills, enter `bunx skills update -p`. Then, read the full diff before you
  commit it.

The `.mcp.json` file connects to the AWS documentation server. This server cannot use
your AWS account.
