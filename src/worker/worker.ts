import { BatchProcessor, EventType, processPartialResponse } from '@aws-lambda-powertools/batch';
import { parser } from '@aws-lambda-powertools/batch/parser';
import type { ParsedRecord } from '@aws-lambda-powertools/batch/types';
import type { Logger } from '@aws-lambda-powertools/logger';
import type { SQSEvent, SQSRecord } from 'aws-lambda';

import { formatGreeting, greetingSchema, type Greeting } from '../greeting.ts';

export interface WorkerDependencies {
  logger: Logger;
}

export const createWorker = ({ logger }: WorkerDependencies) => {
  const processor = new BatchProcessor(EventType.SQS, {
    parser,
    innerSchema: greetingSchema,
    transformer: 'json',
    logger
  });

  const processRecord = async ({ messageId, body }: ParsedRecord<SQSRecord, Greeting>) => {
    logger.info(formatGreeting(body), { messageId });
  };

  return (event: SQSEvent) => processPartialResponse(event, processRecord, processor);
};
