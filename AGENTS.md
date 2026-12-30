# uma

This project is a starter kit for AWS Lambda. This file contains the instructions for coding agents.
The instructions for persons are in `README.md`.

## Before you complete a task

1. Make sure that `bun run verify` shows no errors.
2. Run the code that you changed. Refer to the next section.

The `verify` command does all the checks and shows all the errors together. It does not use an AWS
account or Docker. The project has no CI. Thus, no other check finds your errors.

To do one check, use one of these commands:

| Command                 | Function                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `bun run check`         | Finds type errors                                                                         |
| `bun run lint`          | Finds lint errors. `bun run lint:fix` corrects some of them                               |
| `bun run lint:template` | Finds incorrect names, references, and types in `template.yaml`                           |
| `bun run format`        | Formats the files. `bun run format:check` only finds errors                               |
| `bun run test`          | Does the unit tests one time. To do some of the tests, add a path: `bun run test src/api` |
| `bun run build`         | Makes the bundles in `dist`                                                               |

On a new computer, enter `bun install`. Then, make sure that `sam --version` shows 1.175 or a newer
version.

### Run the code that you changed

Select the commands that apply to your change:

| Change                               | Commands                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| A route                              | `bun run dev`. Then, send requests to `http://127.0.0.1:3000` with `curl`                         |
| A dependency or `rolldown.config.ts` | `bun run build`, and then `node --env-file=.env dist/api/index.mjs`. Then, send requests          |
| The worker                           | `bun run build`, and then `sam local invoke WorkerFunction --event events/greetings.json`         |
| `template.yaml`                      | `bun run verify`. Only a deployment can find all the errors. Refer to [AWS account](#aws-account) |

For the API:

- If there is no `.env` file, copy `.env.example`. The API then starts, but it cannot send messages.
- To send messages, use the queue of a deployed stack. The API then uses the AWS credentials of the
  user. Thus, get approval first.

For the worker:

- Docker must run. If it does not run, tell the user.
- On a computer with an Intel processor, add `--parameter-overrides WorkerArchitecture=x86_64`.
  Without this option, the function does not start.
- Read the output. The exit code is 0 also when the function fails or has a timeout.
- To make a different event, enter `sam local generate-event sqs receive-message --help`.

### Errors that the local checks cannot find

- An IAM permission or an environment variable that is not in `template.yaml`
- An incorrect `EntryPoint` or `CodeUri` of the API
- An incorrect value of a Web Function property, for example an unknown `Runtime`
- A quota of the AWS account

When you change `template.yaml`, read the documentation of each property that you change. In your
report, tell the user that only a deployment can find these errors.

## AWS account

**CAUTION: Get approval from the user before you use a command that changes AWS resources.** These
commands include `bun run deploy`, `sam deploy`, `sam sync`, and `sam delete`.

After the user gives approval for a deployment, do these steps:

1. Enter `bun run deploy --no-confirm-changeset`. Without this option, the command waits for a person.
2. Send a signed request to the API. The section "Access to the API" in `README.md` shows the command.
   A deployment can be successful when the API cannot start.
3. Enter `sam logs`. Make sure that the worker received the message.

To send a message directly to the worker, enter
`sam remote invoke GreetingQueue --event '{"name":"Ada"}'`.

**CAUTION: Do not set `ApiAuthType` to `ApplicationManaged` without approval from the user. This
value makes the API public.**

## Software

The project uses Lambda Web Functions, Lambda Event Functions, AWS SAM, Node.js 26, TypeScript 7,
Powertools for AWS Lambda, Zod 4, Rolldown, Vitest 5, Oxlint, and Oxfmt. The package manager is Bun.
The project does not use ESLint, Prettier, esbuild, or API Gateway.

These versions are possibly newer than your training data. AWS released Web Functions in
October 2026. Do not use only your memory. Read the documentation:

- Before you change the API or its resource, load the `aws-lambda-web-functions` skill.
- Before you add a function, a queue, a schedule, or a workflow, load the `aws-serverless` skill.
- To find a page, use the `aws-knowledge` MCP server.
- To get an AWS page in Markdown, replace `.html` with `.md` in its URL:
  `https://docs.aws.amazon.com/lambda/latest/dg/web-functions.md`
- To see the list of Powertools pages, read
  `https://docs.aws.amazon.com/powertools/typescript/latest/llms.txt`.

### Code that is incorrect in this project

If a skill or an example shows the code in the first column, ignore it. Use the code in the second
column.

| Incorrect                                          | Correct                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| `nodejs24.x`, "Node 24 only"                       | `nodejs26.x`. Web Functions and Event Functions support it                     |
| `AWS::Serverless::Api`, `AWS::Serverless::HttpApi` | `AWS::Serverless::WebFunction`                                                 |
| `handler(event)` for HTTP, `serverless-express`    | A route in `src/api/app.ts`                                                    |
| `callback(null, response)`                         | An `async` handler                                                             |
| `sam build`, `BuildMethod: esbuild`                | `bun run build`. The `sam deploy` command reads the files in `dist`            |
| `sam local start-api`                              | `bun run dev`. The `sam local` commands can run only Event Functions           |
| `external: ['@aws-sdk/*']`                         | Keep the SDK in the bundle. The Web Function runtime does not contain it       |
| `NODE_OPTIONS: --enable-source-maps`               | No option. This variable removes the default memory settings of a Web Function |
| `aws-sdk`                                          | `@aws-sdk/client-*`                                                            |
| `JSON.parse(record.body)`                          | `innerSchema` of the `BatchProcessor`, with a Zod schema                       |
| `enum`, `namespace`, parameter properties          | Union types and objects with `as const`                                        |

## Location of code

- `src/greeting.ts` contains the data contract and the logic. The API and the worker use this file.
- `src/api/app.ts` contains the routes. `src/api/index.ts` starts the server.
- `src/worker/worker.ts` processes the messages. `src/worker/index.ts` contains the Lambda handler.
- `template.yaml` contains the infrastructure. `samconfig.toml` contains the SAM CLI options.
- `events` contains sample events for the unit tests and for `sam local invoke`.

In an `index.ts` file, only read the environment, make the clients, and connect the parts. Put all
other code in the adjacent file. Give clients to that file as parameters.

Import each file directly, with the file extension, for example `./app.ts`. The project has no
barrel files.

### Selection of a function type

| Work                                          | Function type                                     |
| --------------------------------------------- | ------------------------------------------------- |
| HTTP requests, web pages, and streams         | Web Function. Add a route to the API              |
| Messages, schedules, file uploads, and events | Event Function, `AWS::Serverless::Function`       |
| Workflows that wait or have many steps        | Durable function. Load the `aws-serverless` skill |

### New environment variable or AWS resource

1. Add the variable to the `z.object` in the applicable `index.ts` file.
2. Add the variable to the function in `template.yaml`.
3. Add the minimum IAM permission to `template.yaml`. Do not use `*` as a resource.
4. If the API uses the variable, add an example value to `.env.example`.

No local check finds an error in step 2 or step 3. Thus, examine `template.yaml` again.

**CAUTION: Do not put a secret in an environment variable or in `template.yaml`. Use AWS Secrets
Manager and read the secret when the function starts.**

### Rules for functions

- One API process answers many requests at the same time. Do not keep data of a request in a module
  variable.
- SQS can send a message more than one time. Make sure that a second message has no bad effect. For
  this, use `@aws-lambda-powertools/idempotency`.
- To report a message that failed, throw an error in `processRecord`. SQS then sends only that message
  again. After 5 failures, SQS moves the message to the dead-letter queue.
- Use the Powertools `Logger`, not `console.log`. Do not put personal data in the logs.

## Tests

The project has only unit tests. They examine logic, routes, validation, and message failures. Put
each test adjacent to the code that it examines. Vitest shows an error for a test that has no
assertions.

- To test a route, use `app.resolveRequest`. Refer to `src/api/app.test.ts`.
- To test the worker, use an event from the `events` directory.
- Do not write an emulator or a mock of an AWS service. AWS recommends
  [tests on a deployed stack](https://docs.aws.amazon.com/lambda/latest/dg/testing-guide.html) for
  permissions and configuration.
- Do not add test scripts. Use the commands of the SAM CLI.

## Lint rules

The `anti-slop` rules are in `tools/oxlint/anti-slop`. That code comes from a different project. Do
not change it.

These rules reject code that does not keep type information. When a rule shows an error, correct the
cause of the error:

- For `unknown` types and `typeof` checks, validate the data with Zod where it goes into the
  application. Then, use the validated type in all other code.
- For `as` assertions, remove the assertion. If the assertion is necessary, write a `// SAFETY:`
  comment above it. The comment must show that the assertion is correct.
- For `vi.mock` and other module mocks, give the dependency to the function as a parameter. Refer to
  `src/api/app.test.ts` for an example.

Do not disable a rule or a test to remove an error. Do not make the options in `tsconfig.json` less
strict. If a rule is incorrect for this project, tell the user. The user makes the decision.

## Agent skills

**CAUTION: Get approval from the user before you install or update a skill. Some public skills
contain malware.**

1. Tell the user the name of the source repository.
2. After the installation, show the full diff to the user.
3. Do not commit the diff before the user gives approval.
