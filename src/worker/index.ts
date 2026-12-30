import { Logger } from '@aws-lambda-powertools/logger';
import type { Context, SQSEvent } from 'aws-lambda';

import { createWorker } from './worker.ts';

const logger = new Logger({ serviceName: 'worker' });
const worker = createWorker({ logger });

export const handler = async (event: SQSEvent, context: Context) => {
  logger.addContext(context);
  return worker(event);
};
