import { Router } from '@aws-lambda-powertools/event-handler/http';
import type { Logger } from '@aws-lambda-powertools/logger';

import { greetingSchema, type Greeting } from '../greeting.ts';

export interface AppDependencies {
  logger: Logger;
  queueGreeting: (greeting: Greeting) => Promise<void>;
}

export const createApp = ({ logger, queueGreeting }: AppDependencies) => {
  const app = new Router({ logger });

  app.get('/', () => ({ message: 'hello world' }));

  app.post(
    '/greetings',
    async ({ valid }) => {
      const greeting = valid.req.body;
      await queueGreeting(greeting);
      logger.info('Greeting queued');
      return Response.json(greeting, { status: 202 });
    },
    { validation: { req: { body: greetingSchema } } }
  );

  return app;
};
