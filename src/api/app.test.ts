import { Logger } from '@aws-lambda-powertools/logger';
import type { Context } from 'aws-lambda';
import { expect, test, vi } from 'vitest';

import { type AppDependencies, createApp } from './app.ts';

type QueueGreeting = AppDependencies['queueGreeting'];

const context: Context = {
  awsRequestId: 'test',
  functionName: 'api',
  functionVersion: '1',
  invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:api',
  memoryLimitInMB: '2048',
  logGroupName: 'api',
  logStreamName: 'api',
  callbackWaitsForEmptyEventLoop: false,
  getRemainingTimeInMillis: () => 1000,
  done: () => {},
  fail: () => {},
  succeed: () => {}
};

const postGreeting = (queueGreeting: QueueGreeting, body: string) => {
  const app = createApp({ logger: new Logger({ logLevel: 'SILENT' }), queueGreeting });
  const request = new Request('http://localhost/greetings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body
  });
  return app.resolveRequest(request, context);
};

test('queues a valid greeting without the unnecessary spaces', async () => {
  const queueGreeting = vi.fn<QueueGreeting>(async () => {});

  const response = await postGreeting(queueGreeting, '{"name":"  Ada "}');

  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ name: 'Ada' });
  expect(queueGreeting).toHaveBeenCalledExactlyOnceWith({ name: 'Ada' });
});

test.each([
  ['an empty name', '{"name":" "}'],
  ['no name', '{}'],
  ['incorrect JSON', '{']
])('rejects %s', async (_, body) => {
  const queueGreeting = vi.fn<QueueGreeting>(async () => {});

  const response = await postGreeting(queueGreeting, body);

  expect(response.status).toBe(422);
  expect(queueGreeting).not.toHaveBeenCalled();
});

test('hides the cause of a queue error from the client', async () => {
  const queueGreeting = vi.fn<QueueGreeting>(async () => {
    throw new Error('secret cause');
  });

  const response = await postGreeting(queueGreeting, '{"name":"Ada"}');

  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain('secret cause');
});
