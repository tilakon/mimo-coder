/**
 * One-shot commands: review, explain, test, refactor.
 *
 * Each reads a file, sends it to MiMo with a tailored system prompt,
 * and streams the rendered Markdown to stdout.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import chalk from 'chalk';
import ora from 'ora';
import { MimoClient, type ChatMessage } from './client.js';
import {
  buildFilePrompt,
  explainSystem,
  refactorSystem,
  reviewSystem,
  testSystem,
} from './prompts.js';
import { detectLanguage, renderMarkdown } from './render.js';

interface FileTaskOptions {
  file: string;
  model?: string;
  instruction?: string;
}

async function runFileTask(
  system: string,
  opts: FileTaskOptions,
  taskLabel: string
): Promise<void> {
  const abs = path.resolve(opts.file);
  const content = await readFile(abs, 'utf8');
  const filename = path.basename(abs);

  const client = new MimoClient({ model: opts.model });
  const messages: ChatMessage[] = [
    { role: 'system', content: system },
    { role: 'user', content: buildFilePrompt(filename, content, opts.instruction) },
  ];

  console.log(chalk.bold.cyan(`\nmimo ${taskLabel}`), chalk.gray(`→ ${filename}`));
  const spinner = ora({ text: client.config.model, color: 'cyan' }).start();

  let buffer = '';
  try {
    for await (const delta of client.stream({ messages })) {
      buffer += delta;
    }
  } finally {
    spinner.stop();
  }

  console.log(renderMarkdown(buffer));
}

export function runReview(opts: FileTaskOptions): Promise<void> {
  return runFileTask(reviewSystem(), opts, 'review');
}

export function runExplain(opts: FileTaskOptions): Promise<void> {
  return runFileTask(explainSystem(), opts, 'explain');
}

export function runRefactor(opts: FileTaskOptions): Promise<void> {
  return runFileTask(refactorSystem(), opts, 'refactor');
}

export function runTest(opts: FileTaskOptions): Promise<void> {
  const language = detectLanguage(opts.file);
  return runFileTask(testSystem(language), opts, 'test');
}
