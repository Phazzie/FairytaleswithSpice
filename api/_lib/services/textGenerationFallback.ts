// Created: 2026-12-15 20:20 EST

import { getRemainingRequestBudgetMs } from '../config/xaiConfig';
import { logWarn } from '../utils/logger';
import {
  CLAUDE_WINDOW_SLACK_MS,
  MIN_CLAUDE_FALLBACK_TIMEOUT_MS,
  canLeaveXaiForClaude,
  claudeFallbackFailedMessage,
  claudeFallbackSkippedMessage,
  claudeMissingAfterXaiMessage,
  classifyProviderFailure,
  type ProviderFailureKind
} from './providerFailure';
import type { ClaudeTextClient, ClaudeTextRequest } from './claudeTextClient';
import { MIN_XAI_FALLBACK_TIMEOUT_MS, TextProviderError, type XaiTextClient, type XaiTextRequest, type XaiTextResponse } from './xaiTextClient';

export type TextProviderMode = 'auto' | 'xai' | 'claude';

export function getTextProviderMode(env: NodeJS.ProcessEnv = process.env): TextProviderMode {
  const value = env['STORY_LAB_TEXT_PROVIDER']?.trim().toLowerCase();
  if (value === 'xai' || value === 'claude') {
    return value;
  }

  return 'auto';
}

export function hasConfiguredTextProvider(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env['XAI_API_KEY']?.trim() || env['ANTHROPIC_API_KEY']?.trim());
}

export async function generateWithTextProviders(input: {
  xaiClient: Pick<XaiTextClient, 'hasApiKey' | 'generateText'>;
  claudeClient: Pick<ClaudeTextClient, 'hasApiKey' | 'generateText'>;
  request: XaiTextRequest;
  env?: NodeJS.ProcessEnv;
}): Promise<XaiTextResponse> {
  const env = input.env ?? process.env;
  const mode = getTextProviderMode(env);
  const claudeReady = mode !== 'xai' && input.claudeClient.hasApiKey();
  const xaiReady = mode !== 'claude' && input.xaiClient.hasApiKey();
  const startedAtMs = input.request.requestStartedAtMs ?? Date.now();

  if (!xaiReady && claudeReady) {
    return generateWithClaude(input.claudeClient, input.request, startedAtMs);
  }

  if (!xaiReady) {
    throw new Error('The AI story engine is not configured for this deployment. Set XAI_API_KEY or ANTHROPIC_API_KEY before generating stories.');
  }

  const xaiRequest = claudeReady
    ? requestReservingClaude(input.request, startedAtMs)
    : input.request;

  if (!xaiRequest) {
    return generateWithClaude(input.claudeClient, input.request, startedAtMs);
  }

  try {
    return await input.xaiClient.generateText(xaiRequest);
  } catch (error) {
    const kind = failureKindOf(error);
    if (!claudeReady || !canLeaveXaiForClaude(kind)) {
      throw new Error(input.claudeClient.hasApiKey() ? preservedProviderMessage(error, kind) : claudeMissingAfterXaiMessage(kind));
    }

    const remainingMs = getRemainingRequestBudgetMs(startedAtMs);
    if (remainingMs < MIN_CLAUDE_FALLBACK_TIMEOUT_MS) {
      logWarn('xAI failed and the request window has no room left for Claude.', input.request.context, {
        operation: input.request.operation,
        failureKind: kind,
        remainingMs
      });
      throw new Error(claudeFallbackSkippedMessage(kind));
    }

    logWarn('xAI failed; asking Claude to write this chapter.', input.request.context, {
      operation: input.request.operation,
      failureKind: kind,
      remainingMs
    });

    try {
      const response = await generateWithClaude(input.claudeClient, input.request, startedAtMs, remainingMs);
      return {
        ...response,
        fallbackFromModel: response.fallbackFromModel ?? 'xai'
      };
    } catch (claudeError) {
      logWarn('Claude fallback failed after xAI.', input.request.context, {
        operation: input.request.operation,
        failureKind: kind,
        claudeFailure: classifyProviderFailure(claudeError)
      });
      throw new Error(claudeFallbackFailedMessage(kind));
    }
  }
}

export function xaiTimeoutReservingClaude(requestedTimeoutMs: number, remainingMs: number): number | null {
  const budget = remainingMs - MIN_CLAUDE_FALLBACK_TIMEOUT_MS - CLAUDE_WINDOW_SLACK_MS;
  if (budget < MIN_XAI_FALLBACK_TIMEOUT_MS) {
    return null;
  }

  return Math.min(requestedTimeoutMs, budget);
}

function requestReservingClaude(request: XaiTextRequest, startedAtMs: number): XaiTextRequest | null {
  const timeoutMs = xaiTimeoutReservingClaude(request.timeoutMs, getRemainingRequestBudgetMs(startedAtMs));
  if (timeoutMs === null) {
    return null;
  }

  return {
    ...request,
    timeoutMs,
    fallbackTimeoutMs: 0,
    allowFallback: false
  };
}

function failureKindOf(error: unknown): ProviderFailureKind {
  if (error instanceof TextProviderError) {
    return error.failureKind;
  }

  return classifyProviderFailure(error);
}

function preservedProviderMessage(error: unknown, kind: ProviderFailureKind): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return claudeMissingAfterXaiMessage(kind);
}

async function generateWithClaude(
  claudeClient: Pick<ClaudeTextClient, 'generateText'>,
  request: XaiTextRequest,
  startedAtMs: number,
  remainingMs = getRemainingRequestBudgetMs(startedAtMs)
): Promise<XaiTextResponse> {
  if (remainingMs < MIN_XAI_FALLBACK_TIMEOUT_MS) {
    throw new Error('Insufficient time remaining in the request budget to safely generate this chapter');
  }

  const claudeRequest: ClaudeTextRequest = {
    system: request.system,
    user: request.user,
    maxOutputTokens: request.maxOutputTokens,
    temperature: request.temperature,
    timeoutMs: Math.min(request.timeoutMs, remainingMs),
    context: request.context,
    operation: request.operation
  };
  const response = await claudeClient.generateText(claudeRequest);

  return {
    text: response.text,
    model: response.model,
    latencyMs: response.latencyMs,
    usage: response.usage
  };
}
