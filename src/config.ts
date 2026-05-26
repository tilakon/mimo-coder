/**
 * Configuration loader for mimo-coder.
 *
 * Resolves API key, base URL, and default model from (in order):
 *   1. Explicit options passed in
 *   2. Environment variables (MIMO_API_KEY, MIMO_BASE_URL, MIMO_MODEL)
 *   3. Sensible defaults
 */
import 'dotenv/config';

export interface MimoConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

export const DEFAULT_BASE_URL = 'https://api.xiaomimimo.com/v1';
export const DEFAULT_MODEL = 'mimo-v2.5-pro';

export function loadConfig(overrides: Partial<MimoConfig> = {}): MimoConfig {
  const apiKey = overrides.apiKey ?? process.env.MIMO_API_KEY ?? '';
  const baseURL = overrides.baseURL ?? process.env.MIMO_BASE_URL ?? DEFAULT_BASE_URL;
  const model = overrides.model ?? process.env.MIMO_MODEL ?? DEFAULT_MODEL;

  if (!apiKey) {
    throw new Error(
      'Missing MIMO_API_KEY. Set it in your environment or .env file. ' +
        'Get one at https://platform.xiaomimimo.com'
    );
  }

  return { apiKey, baseURL, model };
}
