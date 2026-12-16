// Created: 2026-12-15 20:20 EST

export type ProviderFailureKind = 'credits' | 'rate_limit' | 'auth' | 'timed_out' | 'unavailable';

export const MIN_CLAUDE_FALLBACK_TIMEOUT_MS = 15000;

/**
 * Held back from the xAI attempt, on top of the Claude minimum, so a timeout
 * that lands a millisecond late still leaves Claude a full window.
 */
export const CLAUDE_WINDOW_SLACK_MS = 2000;

const CREDIT_TEXT = /credit|quota|billing|payment|insufficient_quota|spend limit|out of funds|exceeded your current quota/i;

export function classifyProviderFailure(error: unknown): ProviderFailureKind {
  const providerError = readProviderError(error);
  const status = providerError.status;
  const text = providerError.text;

  if (providerError.code === 'ECONNABORTED' || providerError.code === 'ETIMEDOUT' || /timeout|timed out/i.test(text)) {
    return 'timed_out';
  }

  if (status === 402 || CREDIT_TEXT.test(text)) {
    return 'credits';
  }

  if (status === 401 || status === 403) {
    return 'auth';
  }

  if (status === 429) {
    return 'rate_limit';
  }

  return 'unavailable';
}

export function canLeaveXaiForClaude(kind: ProviderFailureKind): boolean {
  return kind === 'credits' || kind === 'rate_limit' || kind === 'auth' || kind === 'timed_out' || kind === 'unavailable';
}

export function isXaiProfileRetryable(error: unknown): boolean {
  const kind = classifyProviderFailure(error);
  if (kind === 'credits' || kind === 'auth') {
    return false;
  }

  const providerError = readProviderError(error);
  if (providerError.status === undefined) {
    return kind === 'timed_out' || providerError.code === 'ECONNRESET';
  }

  return providerError.status === 408 || providerError.status === 429 || providerError.status >= 500;
}

export function xaiReaderMessage(kind: ProviderFailureKind): string {
  switch (kind) {
    case 'credits':
      return 'xAI is out of credits.';
    case 'rate_limit':
      return 'xAI rate-limited this request.';
    case 'auth':
      return 'xAI rejected the API key.';
    case 'timed_out':
      return 'xAI did not answer in time.';
    default:
      return 'xAI service temporarily unavailable';
  }
}

export function claudeFallbackSkippedMessage(kind: ProviderFailureKind): string {
  return `${xaiReaderMessage(kind)} Claude was not started because the request window was already used.`;
}

export function claudeFallbackFailedMessage(kind: ProviderFailureKind): string {
  return `${xaiReaderMessage(kind)} Claude could not finish the chapter either.`;
}

export function claudeMissingAfterXaiMessage(kind: ProviderFailureKind): string {
  return `${xaiReaderMessage(kind)} Set ANTHROPIC_API_KEY to let Claude write the chapter when xAI cannot.`;
}

function readProviderError(error: unknown): { status?: number; code?: string; text: string } {
  if (!error || typeof error !== 'object') {
    return { text: '' };
  }

  const record = error as {
    code?: unknown;
    message?: unknown;
    response?: { status?: unknown; data?: unknown };
  };
  const status = typeof record.response?.status === 'number' ? record.response.status : undefined;
  const code = typeof record.code === 'string' ? record.code : undefined;
  const parts = [typeof record.message === 'string' ? record.message : ''];
  parts.push(readResponseText(record.response?.data));

  return {
    status,
    code,
    text: parts.filter(Boolean).join(' ')
  };
}

function readResponseText(data: unknown): string {
  if (typeof data === 'string') {
    return data;
  }

  if (!data || typeof data !== 'object') {
    return '';
  }

  const record = data as { message?: unknown; error?: unknown; code?: unknown };
  const nested = record.error && typeof record.error === 'object'
    ? record.error as { message?: unknown; code?: unknown; type?: unknown }
    : undefined;

  return [
    record.message,
    record.code,
    nested?.message,
    nested?.code,
    nested?.type
  ].filter((value): value is string => typeof value === 'string').join(' ');
}
