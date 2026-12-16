#!/usr/bin/env tsx
// Created: 2026-12-15 20:20 EST

import assert from 'node:assert/strict';
import { classifyProviderFailure, isXaiProfileRetryable } from '../api/_lib/services/providerFailure';
import { generateWithTextProviders, xaiTimeoutReservingClaude } from '../api/_lib/services/textGenerationFallback';
import { TextProviderError } from '../api/_lib/services/xaiTextClient';
import type { XaiTextRequest, XaiTextResponse } from '../api/_lib/services/xaiTextClient';

function request(): XaiTextRequest {
  return {
    operation: 'genesis',
    system: 'system',
    user: 'user',
    maxOutputTokens: 100,
    temperature: 0.8,
    topP: 0.95,
    timeoutMs: 40000,
    requestStartedAtMs: Date.now()
  };
}

function creditError(): TextProviderError {
  return new TextProviderError('credits', 'xAI is out of credits.');
}

function claudeResponse(): XaiTextResponse {
  return {
    text: 'Claude wrote the chapter.',
    model: 'claude-sonnet-4-5',
    latencyMs: 10
  };
}

async function main(): Promise<void> {
assert.equal(
  classifyProviderFailure({ response: { status: 402, data: { error: { message: 'payment required' } } } }),
  'credits',
  'HTTP 402 is an xAI credit failure'
);

assert.equal(
  classifyProviderFailure({ response: { status: 429, data: { error: { message: 'insufficient credits for this team' } } } }),
  'credits',
  'a 429 that names credits is not a plain rate limit'
);

assert.equal(
  isXaiProfileRetryable({ response: { status: 429, data: { error: { message: 'insufficient credits' } } } }),
  false,
  'a credit rejection must not spend the fast-profile retry'
);

assert.equal(
  classifyProviderFailure({ code: 'ECONNABORTED', message: 'timeout of 40000ms exceeded' }),
  'timed_out',
  'the production 40 second abort is a timeout'
);

{
  let claudeCalls = 0;
  const response = await generateWithTextProviders({
    env: { ANTHROPIC_API_KEY: 'claude-test', STORY_LAB_TEXT_PROVIDER: 'auto' },
    xaiClient: {
      hasApiKey: () => true,
      generateText: async () => {
        throw creditError();
      }
    },
    claudeClient: {
      hasApiKey: () => true,
      generateText: async () => {
        claudeCalls += 1;
        return {
          text: claudeResponse().text,
          model: claudeResponse().model,
          latencyMs: 10
        };
      }
    },
    request: request()
  });

  assert.equal(claudeCalls, 1, 'an xAI credit failure should ask Claude');
  assert.equal(response.text, 'Claude wrote the chapter.');
  assert.equal(response.fallbackFromModel, 'xai');
}

{
  await assert.rejects(
    () => generateWithTextProviders({
      env: { STORY_LAB_TEXT_PROVIDER: 'auto' },
      xaiClient: {
        hasApiKey: () => true,
        generateText: async () => {
          throw creditError();
        }
      },
      claudeClient: {
        hasApiKey: () => false,
        generateText: async () => {
          throw new Error('Claude should not be called without a key');
        }
      },
      request: request()
    }),
    /xAI is out of credits\. Set ANTHROPIC_API_KEY/,
    'a credit failure without Claude configured should name both the cause and the missing key'
  );
}

{
  let xaiCalls = 0;
  const response = await generateWithTextProviders({
    env: { ANTHROPIC_API_KEY: 'claude-test', XAI_API_KEY: 'xai-test', STORY_LAB_TEXT_PROVIDER: 'claude' },
    xaiClient: {
      hasApiKey: () => true,
      generateText: async () => {
        xaiCalls += 1;
        throw new Error('xAI should not be called when the provider is Claude');
      }
    },
    claudeClient: {
      hasApiKey: () => true,
      generateText: async () => ({
        text: 'Only Claude.',
        model: 'claude-sonnet-4-5',
        latencyMs: 5
      })
    },
    request: request()
  });

  assert.equal(xaiCalls, 0, 'STORY_LAB_TEXT_PROVIDER=claude should skip xAI');
  assert.equal(response.text, 'Only Claude.');
}

assert.equal(xaiTimeoutReservingClaude(40000, 55000), 38000, 'a 55 second window must keep 15 seconds plus 2 seconds of slack for Claude');
assert.equal(xaiTimeoutReservingClaude(40000, 15000), null, 'no xAI attempt should start when Claude would have less than its minimum');

{
  let seenTimeoutMs = 0;
  let sawFastRetry = true;
  let claudeCalls = 0;
  const response = await generateWithTextProviders({
    env: { ANTHROPIC_API_KEY: 'claude-test', STORY_LAB_TEXT_PROVIDER: 'auto' },
    xaiClient: {
      hasApiKey: () => true,
      generateText: async (candidate) => {
        seenTimeoutMs = candidate.timeoutMs;
        sawFastRetry = candidate.allowFallback !== false;
        throw new TextProviderError('timed_out', 'xAI service temporarily unavailable');
      }
    },
    claudeClient: {
      hasApiKey: () => true,
      generateText: async () => {
        claudeCalls += 1;
        return { text: 'Claude after the reserved window.', model: 'claude-sonnet-4-5', latencyMs: 1 };
      }
    },
    request: request()
  });

  assert.equal(sawFastRetry, false, 'the xAI fast-profile retry must not spend the Claude window');
  assert.ok(seenTimeoutMs > 0 && seenTimeoutMs <= 38000, `xAI timeout should be at most 38000ms, got ${seenTimeoutMs}`);
  assert.equal(claudeCalls, 1, 'a timeout inside the reserved xAI budget should still reach Claude');
  assert.equal(response.text, 'Claude after the reserved window.');
}

console.log('Text provider fallback tests passed');
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
