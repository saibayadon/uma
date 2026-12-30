import { Logger } from '@aws-lambda-powertools/logger';
import { expect, test } from 'vitest';

import event from '../../events/greetings.json' with { type: 'json' };
import { createWorker } from './worker.ts';

test('reports only the incorrect message as a failure', async () => {
  const worker = createWorker({ logger: new Logger({ logLevel: 'SILENT' }) });

  const response = await worker(event);

  expect(response).toEqual({ batchItemFailures: [{ itemIdentifier: 'incorrect-message' }] });
});
