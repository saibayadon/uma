import { serve } from '@aws-lambda-powertools/event-handler/http/web-function';
import { Logger } from '@aws-lambda-powertools/logger';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { z } from 'zod';

import { createApp } from './app.ts';

const { GREETING_QUEUE_URL } = z.object({ GREETING_QUEUE_URL: z.url() }).parse(process.env);

const sqs = new SQSClient();

const app = createApp({
  logger: new Logger({ serviceName: 'api' }),
  queueGreeting: async (greeting) => {
    await sqs.send(
      new SendMessageCommand({
        QueueUrl: GREETING_QUEUE_URL,
        MessageBody: JSON.stringify(greeting)
      })
    );
  }
});

await serve(app);
