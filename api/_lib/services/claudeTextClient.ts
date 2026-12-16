// Created: 2026-12-15 20:20 EST

import axios from 'axios';
import { logInfo, logPerformance, type LogContext } from '../utils/logger';

export const DEFAULT_ANTHROPIC_MODEL = 'claude-sonnet-4-5';
export const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages';
export const ANTHROPIC_VERSION = '2023-06-01';

export interface ClaudeTextRequest {
  system: string;
  user: string;
  maxOutputTokens: number;
  temperature: number;
  timeoutMs: number;
  context?: LogContext;
  operation: string;
}

export interface ClaudeTextResponse {
  text: string;
  model: string;
  latencyMs: number;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
}

interface AnthropicMessagePayload {
  model?: string;
  content?: Array<{ type?: string; text?: string }>;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
  };
}

export function hasAnthropicApiKey(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env['ANTHROPIC_API_KEY']?.trim());
}

export function getAnthropicModel(env: NodeJS.ProcessEnv = process.env): string {
  return env['ANTHROPIC_MODEL']?.trim() || DEFAULT_ANTHROPIC_MODEL;
}

export class ClaudeTextClient {
  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {}

  hasApiKey(): boolean {
    return hasAnthropicApiKey(this.env);
  }

  async generateText(request: ClaudeTextRequest): Promise<ClaudeTextResponse> {
    const apiKey = this.env['ANTHROPIC_API_KEY']?.trim();
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is required for Claude generation.');
    }

    const model = getAnthropicModel(this.env);
    const startedAt = Date.now();
    logInfo('Calling Claude Messages API', request.context, {
      operation: request.operation,
      model,
      maxOutputTokens: request.maxOutputTokens,
      timeoutMs: request.timeoutMs
    });

    const response = await axios.post<AnthropicMessagePayload>(
      this.env['ANTHROPIC_MESSAGES_API_URL']?.trim() || ANTHROPIC_MESSAGES_URL,
      {
        model,
        max_tokens: request.maxOutputTokens,
        temperature: request.temperature,
        system: request.system,
        messages: [{ role: 'user', content: request.user }]
      },
      {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': ANTHROPIC_VERSION,
          'content-type': 'application/json'
        },
        timeout: request.timeoutMs
      }
    );

    const text = (response.data.content ?? [])
      .filter(block => block?.type === 'text' && typeof block.text === 'string')
      .map(block => block.text?.trim() ?? '')
      .filter(Boolean)
      .join('\n\n')
      .trim();

    if (!text) {
      throw new Error('Claude response did not include output text.');
    }

    const latencyMs = Date.now() - startedAt;
    logPerformance('Claude Messages API call', latencyMs, request.context, {
      operation: request.operation,
      model,
      inputTokens: response.data.usage?.input_tokens,
      outputTokens: response.data.usage?.output_tokens
    });

    const inputTokens = response.data.usage?.input_tokens;
    const outputTokens = response.data.usage?.output_tokens;

    return {
      text,
      model: response.data.model || model,
      latencyMs,
      usage: {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens !== undefined || outputTokens !== undefined
          ? (inputTokens ?? 0) + (outputTokens ?? 0)
          : undefined
      }
    };
  }
}
