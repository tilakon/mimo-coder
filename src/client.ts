/**
 * Thin wrapper around the OpenAI-compatible MiMo client.
 *
 * MiMo's API is OpenAI-compatible, so we reuse the official `openai` SDK
 * and just point it at the MiMo base URL. This keeps the integration
 * familiar to anyone who has used Claude Code, Cursor, or similar tools.
 */
import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { loadConfig, type MimoConfig } from './config.js';

export type ChatMessage = ChatCompletionMessageParam;

export interface StreamOptions {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  signal?: AbortSignal;
}

export class MimoClient {
  readonly config: MimoConfig;
  private readonly openai: OpenAI;

  constructor(config?: Partial<MimoConfig>) {
    this.config = loadConfig(config);
    this.openai = new OpenAI({
      apiKey: this.config.apiKey,
      baseURL: this.config.baseURL,
    });
  }

  /** Send a one-shot completion and return the full assistant text. */
  async complete(opts: StreamOptions): Promise<string> {
    const res = await this.openai.chat.completions.create(
      {
        model: opts.model ?? this.config.model,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.2,
        stream: false,
      },
      { signal: opts.signal }
    );
    return res.choices[0]?.message?.content ?? '';
  }

  /** Stream tokens. Yields incremental delta strings. */
  async *stream(opts: StreamOptions): AsyncGenerator<string, void, void> {
    const stream = await this.openai.chat.completions.create(
      {
        model: opts.model ?? this.config.model,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.2,
        stream: true,
      },
      { signal: opts.signal }
    );

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) yield delta;
    }
  }
}
